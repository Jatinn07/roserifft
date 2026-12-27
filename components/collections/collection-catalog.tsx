"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/common/product-card";
import { productCategories, products } from "@/components/product/products";
import CollectionDrawer from "./collection-drawer";
import CollectionSort from "./collection-sort";

const categories = ["All jewellery", ...productCategories];
const pageSize = 12;
const edits = [
  { value: "all", label: "All pieces" },
  { value: "new-arrivals", label: "New arrivals" },
  { value: "most-loved", label: "Most loved" },
];
const sorts = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "name", label: "Name: A–Z" },
];
const budgets = [
  { value: "all", label: "Any price" },
  { value: "under-10000", label: "Under ₹10,000" },
  { value: "10000-15000", label: "₹10,000 – ₹15,000" },
  { value: "over-15000", label: "Over ₹15,000" },
];

export default function CollectionCatalog() {
  const params = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const category = categories.find((item) => item.toLowerCase() === params.get("category")) ?? categories[0];
  const edit = edits.find((item) => item.value === params.get("edit")) ?? edits[0];
  const sort = sorts.find((item) => item.value === params.get("sort")) ?? sorts[0];
  const budget = budgets.find((item) => item.value === params.get("price")) ?? budgets[0];
  const search = params.get("search") ?? "";
  const activeFilters = [
    ...(category !== categories[0] ? [{ key: "category", label: category }] : []),
    ...(edit.value !== "all" ? [{ key: "edit", label: edit.label }] : []),
    ...(budget.value !== "all" ? [{ key: "price", label: budget.label }] : []),
    ...(search.trim() ? [{ key: "search", label: `Search: ${search}` }] : []),
  ];

  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    next.delete("page");
    if (!value) next.delete(key);
    else next.set(key, value);
    window.history.replaceState(null, "", `/collections${next.size ? `?${next}` : ""}`);
  }

  function clearFilters() {
    const next = new URLSearchParams(window.location.search);
    ["category", "edit", "price", "search", "page"].forEach((key) => next.delete(key));
    window.history.replaceState(null, "", `/collections${next.size ? `?${next}` : ""}`);
  }

  const visible = products.filter((product) => {
    const matchesCategory = category === "All jewellery" || category === product.category;
    const matchesEdit = edit.value === "all" || product.edit === edit.value;
    const price = Number(product.price.replaceAll(",", ""));
    const matchesBudget = budget.value === "all"
      || (budget.value === "under-10000" && price < 10000)
      || (budget.value === "10000-15000" && price >= 10000 && price <= 15000)
      || (budget.value === "over-15000" && price > 15000);
    const matchesSearch = `${product.name} ${product.category} ${product.specifications.material}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesCategory && matchesEdit && matchesBudget && matchesSearch;
  });

  if (sort.value === "price-low") visible.sort((a, b) => Number(a.price.replaceAll(",", "")) - Number(b.price.replaceAll(",", "")));
  if (sort.value === "price-high") visible.sort((a, b) => Number(b.price.replaceAll(",", "")) - Number(a.price.replaceAll(",", "")));
  if (sort.value === "name") visible.sort((a, b) => a.name.localeCompare(b.name));

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const requestedPage = Number(params.get("page") ?? "1");
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, pageCount) : 1;
  const start = (page - 1) * pageSize;
  const pageProducts = visible.slice(start, start + pageSize);

  function changePage(nextPage: number) {
    if (nextPage < 1 || nextPage > pageCount || nextPage === page) return;
    const next = new URLSearchParams(window.location.search);
    if (nextPage === 1) next.delete("page");
    else next.set("page", String(nextPage));
    window.history.pushState(null, "", `/collections${next.size ? `?${next}` : ""}`);
    document.getElementById("collection-pieces")?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  const resultLabel = `${visible.length} ${visible.length === 1 ? "piece" : "pieces"}`;
  const radioClass = "size-4 shrink-0 cursor-pointer accent-wine";

  return (
    <section id="collection-pieces" aria-label="Shop the collection" className="scroll-mt-20 pb-14 md:pb-20">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center border-y border-line">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(true)}
          className="flex min-h-12 w-fit items-center gap-2.5 py-2 text-[10px] uppercase tracking-[0.12em] transition-colors hover:text-accent"
        >
          <SlidersHorizontal size={16} strokeWidth={1.3} />
          Filter {activeFilters.length > 0 && <span className="text-muted">({activeFilters.length})</span>}
        </button>
        <p role="status" aria-live="polite" className="text-[10px] text-muted">{resultLabel}</p>
        <CollectionSort
          value={sort.value}
          options={sorts}
          onChange={(value) => updateFilter("sort", value === "featured" ? "" : value)}
        />
      </div>
      {activeFilters.length > 0 && (
        <div className="flex items-start justify-between gap-3 pt-5">
          <div className="flex min-w-0 flex-wrap gap-2">
            {activeFilters.map((filter) => (
              <button key={filter.key} type="button" onClick={() => updateFilter(filter.key, "")} aria-label={`Remove ${filter.label} filter`} className="flex min-h-9 max-w-full items-center gap-3 border border-line px-3 py-2 text-left text-[10px]">
                <span className="min-w-0 break-words">{filter.label}</span>
                <X size={12} strokeWidth={1.3} className="shrink-0" />
              </button>
            ))}
          </div>
          <button type="button" onClick={clearFilters} className="min-h-9 shrink-0 text-[10px] text-muted underline decoration-line underline-offset-4">Clear</button>
        </div>
      )}
      <div className="pt-7 md:pt-9">
        {visible.length > 0 ? (
          <div id="collection-products" className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4 lg:gap-y-12">
            {pageProducts.map((product) => (
              <ProductCard key={product.slug} {...product} showCartButton sizes="(max-width: 767px) 45vw, (max-width: 1023px) 30vw, 23vw" />
            ))}
          </div>
        ) : (
          <div className="flex min-h-80 flex-col items-center justify-center border-b border-line/60 px-4 py-14 text-center">
            <p className="mb-3 text-[9px] uppercase tracking-[0.18em] text-muted">A little more to discover</p>
            <h2 className="font-display text-3xl md:text-4xl">No pieces found.</h2>
            <p className="mt-3 max-w-sm text-xs leading-6 text-muted">Try another search or clear your filters to explore the collection.</p>
            <button type="button" onClick={clearFilters} className="mt-6 border-b border-accent/40 pb-2 text-[10px] uppercase tracking-wider">Explore all jewellery</button>
          </div>
        )}
      </div>
      {pageCount > 1 && (
        <div className="mt-10 flex flex-col items-center gap-4 border-t border-line pt-6 sm:flex-row sm:justify-between">
          <p role="status" aria-live="polite" className="text-[10px] text-muted">
            Showing {start + 1}–{Math.min(start + pageSize, visible.length)} of {visible.length} pieces
          </p>
          <nav aria-label="Collection pagination" className="flex items-center gap-1">
            <button type="button" disabled={page === 1} onClick={() => changePage(page - 1)} aria-label="Previous page" aria-controls="collection-products" className="flex size-11 items-center justify-center text-accent transition-colors hover:bg-cream disabled:cursor-default disabled:opacity-30">
              <ArrowLeft size={16} strokeWidth={1.3} />
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <button key={number} type="button" onClick={() => changePage(number)} aria-label={`Page ${number}`} aria-current={page === number ? "page" : undefined} aria-controls="collection-products" className={`flex size-10 items-center justify-center text-xs transition-colors ${page === number ? "bg-wine text-cream" : "text-muted hover:bg-cream hover:text-wine"}`}>
                {number}
              </button>
            ))}
            <button type="button" disabled={page === pageCount} onClick={() => changePage(page + 1)} aria-label="Next page" aria-controls="collection-products" className="flex size-11 items-center justify-center text-accent transition-colors hover:bg-cream disabled:cursor-default disabled:opacity-30">
              <ArrowRight size={16} strokeWidth={1.3} />
            </button>
          </nav>
        </div>
      )}
      <CollectionDrawer open={filtersOpen} side="left" title="Filter the edit" onClose={() => setFiltersOpen(false)} footer={
        <>
          <div className="mb-4 flex items-center justify-between text-[10px] text-muted">
            <span aria-live="polite">{resultLabel}</span>
            <button type="button" onClick={clearFilters} disabled={activeFilters.length === 0} className="min-h-9 underline decoration-line underline-offset-4 disabled:cursor-default disabled:opacity-40">Clear filters</button>
          </div>
          <button type="button" onClick={() => setFiltersOpen(false)} className="flex min-h-12 w-full items-center justify-center bg-wine px-5 text-[10px] uppercase tracking-[0.12em] text-cream transition-colors hover:bg-accent">Show {resultLabel}</button>
        </>
      }>
        <label className="mb-8 flex items-center gap-3 border-b border-line pb-3 text-muted">
          <Search size={16} strokeWidth={1.3} aria-hidden="true" />
          <span className="sr-only">Search the collection</span>
          <input type="search" value={search} onChange={(event) => updateFilter("search", event.target.value)} placeholder="Find something you love…" className="min-w-0 flex-1 bg-transparent py-2 text-xs text-ink outline-none placeholder:text-muted" />
        </label>
        <fieldset className="border-b border-line pb-6">
          <legend className="mb-3 text-[10px] font-medium uppercase tracking-[0.14em]">Category</legend>
          {categories.map((item) => (
            <label key={item} className="flex min-h-11 cursor-pointer items-center gap-3 text-xs">
              <input type="radio" name="category" value={item} checked={category === item} onChange={() => updateFilter("category", item === categories[0] ? "" : item.toLowerCase())} className={radioClass} />
              {item}
              <span className="ml-auto text-[10px] text-muted">{item === "All jewellery" ? products.length : products.filter((product) => product.category === item).length}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="mt-6 border-b border-line pb-6">
          <legend className="mb-3 text-[10px] font-medium uppercase tracking-[0.14em]">The edit</legend>
          {edits.map((item) => (
            <label key={item.value} className="flex min-h-11 cursor-pointer items-center gap-3 text-xs">
              <input type="radio" name="edit" value={item.value} checked={edit.value === item.value} onChange={() => updateFilter("edit", item.value === "all" ? "" : item.value)} className={radioClass} />
              {item.label}
            </label>
          ))}
        </fieldset>
        <fieldset className="mt-6">
          <legend className="mb-3 text-[10px] font-medium uppercase tracking-[0.14em]">Price</legend>
          {budgets.map((item) => (
            <label key={item.value} className="flex min-h-11 cursor-pointer items-center gap-3 text-xs">
              <input type="radio" name="price" value={item.value} checked={budget.value === item.value} onChange={() => updateFilter("price", item.value === "all" ? "" : item.value)} className={radioClass} />
              {item.label}
            </label>
          ))}
        </fieldset>
      </CollectionDrawer>

    </section>
  );
}
