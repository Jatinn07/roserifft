import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import Footer from "@/components/common/footer";
import { policyUpdated, storePolicies, type StorePolicy } from "@/lib/policies";
import { storeInfo } from "@/lib/store-info";

export default function PolicyPage({ policy }: { policy: StorePolicy }) {
  return (
    <>
      <main className="container pb-16 pt-28 md:pb-24 md:pt-36">
        <nav aria-label="Breadcrumb" className="mb-9 flex flex-wrap items-center gap-2 text-[10px] text-muted">
          <Link href="/" className="hover:text-accent">Home</Link>
          <ChevronRight size={11} strokeWidth={1.2} />
          <span aria-current="page">{policy.title}</span>
        </nav>
        <div className="mb-10 max-w-3xl border-b border-line pb-8 md:mb-12 md:pb-10">
          <p className="mb-4 text-[9px] uppercase tracking-[0.18em] text-muted">Rose Rift · Customer information</p>
          <h1 className="font-display text-[40px] leading-[1.1] tracking-[-0.025em] sm:text-[52px] lg:text-[64px]">{policy.title}</h1>
          <p className="mt-5 max-w-xl text-xs leading-6 text-muted">{policy.summary}</p>
          <p className="mt-4 text-[10px] text-muted">Last updated {policyUpdated}</p>
        </div>
        <div className="grid items-start gap-10 md:grid-cols-[180px_minmax(0,1fr)] md:gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-20">
          <aside className="min-w-0 md:sticky md:top-28">
            <p className="mb-4 text-[9px] uppercase tracking-[0.16em] text-muted">On this page</p>
            <nav aria-label="Policy contents" className="space-y-1 border-y border-line py-3">
              {policy.sections.map((section, index) => (
                <a key={section.id} href={`#${section.id}`} className="flex min-h-9 items-start gap-3 py-2 text-[10px] leading-5 text-muted transition-colors hover:text-accent">
                  <span className="text-accent/65">{String(index + 1).padStart(2, "0")}</span>
                  {section.title}
                </a>
              ))}
            </nav>
            <nav aria-label="Store policies" className="mt-5 space-y-1">
              {storePolicies.map((item) => (
                <Link key={item.path} href={item.path} aria-current={item.path === policy.path ? "page" : undefined} className={`block min-h-9 py-2 text-[10px] leading-5 ${item.path === policy.path ? "text-accent" : "text-muted hover:text-ink"}`}>
                  {item.title}
                </Link>
              ))}
            </nav>
          </aside>
          <div className="min-w-0 max-w-[720px] space-y-9 md:space-y-12">
            {policy.sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-28" aria-labelledby={`${section.id}-heading`}>
                <p className="mb-3 text-[9px] tracking-wider text-accent/65">{String(index + 1).padStart(2, "0")}</p>
                <h2 id={`${section.id}-heading`} className="mb-4 font-display text-[28px] leading-tight md:text-[32px]">{section.title}</h2>
                <div className="space-y-4 text-[13px] leading-7 text-muted">
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  {section.points && (
                    <ul className="list-disc space-y-3 pl-5 marker:text-accent/60">
                      {section.points.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  )}
                </div>
              </section>
            ))}
            <div className="border-t border-line pt-7">
              <h2 className="font-display text-[28px]">Contact {storeInfo.name}</h2>
              <p className="mt-3 text-xs leading-6 text-muted">{storeInfo.location}</p>
              <a href={`mailto:${storeInfo.email}`} className="mt-2 block w-fit text-xs leading-6 text-accent">{storeInfo.email}</a>
              <a href={storeInfo.phoneHref} className="block w-fit text-xs leading-6 text-accent">{storeInfo.phone}</a>
              <Link href="/contact#contact-form" className="mt-3 inline-flex min-h-11 items-center gap-5 text-[10px] uppercase tracking-wider text-accent">
                Contact Customer Care<ArrowUpRight size={14} strokeWidth={1.2} />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
