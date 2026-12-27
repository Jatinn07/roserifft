import { mostLovedProducts, newArrivalProducts } from "@/components/home/products";

export const productCategories = ["Earrings", "Necklaces", "Rings", "Bracelets"];

export type ProductImage = {
  src: string;
  alt: string;
  label: string;
  aspectRatio?: string;
  crop?: string;
};

export type Product = {
  image: string;
  name: string;
  price: string;
  compareAtPrice: string;
  shortDescription: string;
  finishOptions: { name: string; color: string }[];
  slug: string;
  sku: string;
  category: string;
  edit: "new-arrivals" | "most-loved";
  description: string;
  includes: string;
  unitLabel: string;
  sizeOptions: string[];
  sizeLabel: string;
  gallery: ProductImage[];
  specifications: {
    dimensions: string;
    weight: string;
    material: string;
    finish: string;
    closure: string;
  };
};

type CatalogProduct = Omit<Product, "gallery" | "compareAtPrice" | "shortDescription" | "finishOptions">;

const finishes = [
  { name: "Gold tone", color: "#e4a974" },
  { name: "Silver tone", color: "#c7c5c3" },
  { name: "Rose gold tone", color: "#c98d7c" },
];

const shortDescriptions: Record<string, string> = {
  mostloved1: "Blush-toned glass drops on slender golden curves. A playful pair with a little colour and movement.",
  mostloved2: "Violet butterfly forms with delicate enamel and glass details. A softly expressive finishing touch.",
  mostloved3: "Light-catching glass crystals in a delicate halo silhouette. A little sparkle for everyday or evening.",
  mostloved4: "A cascading chandelier silhouette with glass crystal accents. Made for movement and memorable evenings.",
  newarrival1: "Violet floral earrings with a delicate golden outline. Romantic colour in an easy-to-style silhouette.",
  newarrival2: "Softly sculpted rose petals in warm golden tones. A small statement with a botanical spirit.",
  newarrival3: "Delicate glass crystal drops in an elongated silhouette. Understated sparkle, beautifully balanced.",
  newarrival4: "A cool-toned silhouette with luminous glass accents. A quietly expressive pair for day or evening.",
  necklace: "A delicate chain with a light-catching pendant. Adjustable length for a comfortable fit and easy layering.",
  rings: "A softly sculpted ring with delicate glass accents. Wear it alone or make it part of your everyday stack.",
  bracelets: "A fine chain bracelet with a luminous accent. Finished with an extender for an adjustable fit.",
};

const stylingNotes: Record<string, string> = {
  Earrings: "Sold as a matching pair, these earrings are designed to be the focal point of your jewellery edit. Wear them with an open neckline and hair tucked behind the ear, or pair them with a fine chain for a more layered look. Their expressive silhouette works with relaxed daytime dressing and a considered evening outfit alike.",
  Necklaces: "The adjustable chain lets you choose where the pendant sits, from close to the collarbone to a slightly longer layer. Wear it on its own with an open shirt or a simple neckline, or combine it with chains of different lengths. The pendant adds a focal point without overwhelming the rest of your look.",
  Rings: "Choose your preferred US size for a comfortable fit. Wear the ring alone to highlight its sculpted shape, or stack it with a fine band for a more personal combination. Its considered proportions suit everyday styling and add a finishing detail to more dressed-up occasions.",
  Bracelets: "The extender allows you to adjust the bracelet for a comfortable fit at the wrist. Wear it alone with a rolled sleeve or combine it with a watch and a fine chain bracelet. The light-catching accent brings a little movement to a simple, everyday jewellery edit.",
};

export function productImageSource(image: string) {
  return image.startsWith("/") ? image : `/home/${image}.png`;
}

export function productSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const earringDetails = [
  { description: "A little colour, a little movement. Blush-toned glass drops meet slender golden curves in a playful, sculptural silhouette. Pair them with a soft neckline or let them add a little warmth to everyday dressing.", length: "4.2", width: "1.6", weight: "8", material: "Brass with glass beads" },
  { description: "Delicate butterfly forms in dreamy violet tones. A softly expressive pair with light-catching details, equally at home with an easy daytime look or an evening dress.", length: "3.8", width: "2.2", weight: "7", material: "Brass with enamel and glass" },
  { description: "A halo of light in a quietly striking silhouette. Glass crystal accents bring a considered touch of sparkle, designed to sit beautifully alongside a simple chain or on their own.", length: "3.2", width: "1.8", weight: "6", material: "Brass with glass crystals" },
  { description: "An elegant cascade with a light-catching presence. These chandelier earrings bring movement and a little occasion to your look, from a dinner reservation to a day worth dressing up for.", length: "6.4", width: "2.5", weight: "12", material: "Brass with glass crystals" },
  { description: "Violet petals, delicate curves, and a little romance. A floral silhouette with enamel-inspired colour and a soft golden outline. Wear with swept-back hair and let the detail speak.", length: "4.8", width: "2.4", weight: "9", material: "Brass with enamel and glass" },
  { description: "A rose-inspired silhouette with a warm, luminous presence. Softly sculpted petals bring texture to this easy-to-style pair, a small statement for the moments you want to make your own.", length: "3.4", width: "2.0", weight: "7", material: "Brass with enamel" },
  { description: "A delicate drop and a glimmer of light. Glass crystal details follow an elongated silhouette with an understated sparkle, making this pair a natural finishing touch for day or evening.", length: "4.0", width: "1.5", weight: "6", material: "Brass with glass crystals" },
  { description: "Cool tones and an elegant silhouette. A silver-tone finish frames light-catching glass accents for a quietly expressive pair that works just as well with crisp tailoring as it does with silk.", length: "4.6", width: "1.8", weight: "8", material: "Brass with glass crystals" },
];

// Demo catalog
const earrings: CatalogProduct[] = [...mostLovedProducts, ...newArrivalProducts].map((product, index) => {
  const detail = earringDetails[index];
  return {
    ...product,
    slug: productSlug(product.name),
    sku: `RR-E${String(index + 1).padStart(3, "0")}`,
    category: "Earrings",
    edit: index < 4 ? "most-loved" : "new-arrivals",
    description: detail.description,
    includes: "One pair of earrings",
    unitLabel: "per pair",
    sizeOptions: [],
    sizeLabel: "",
    specifications: {
      dimensions: `${detail.length} cm long × ${detail.width} cm wide`,
      weight: `${detail.weight} g per pair`,
      material: detail.material,
      finish: index === 7 ? "Silver tone" : "Gold tone",
      closure: index === 6 ? "Lever back" : "Push back",
    },
  };
});

const otherPieces: Omit<CatalogProduct, "slug">[] = [
  {
    name: "Golden Hour Pendant", image: "necklace", price: "12,500", sku: "RR-N001", category: "Necklaces", edit: "new-arrivals",
    description: "A delicate pendant with a warm golden glow. Its fine chain sits softly at the collarbone, made for a bare neckline, an open shirt, or a personal mix of your favourite layers.",
    includes: "One necklace", unitLabel: "per piece", sizeOptions: [], sizeLabel: "",
    specifications: { dimensions: "40 cm chain + 5 cm extender; 1.8 cm pendant", weight: "5 g", material: "Brass with glass accents", finish: "Gold tone", closure: "Lobster clasp" },
  },
  {
    name: "Everyday Muse Necklace", image: "necklace", price: "9,800", sku: "RR-N002", category: "Necklaces", edit: "most-loved",
    description: "An understated chain with a light-catching pendant. A considered everyday detail to wear close, with an adjustable length that makes layering feel effortless.",
    includes: "One necklace", unitLabel: "per piece", sizeOptions: [], sizeLabel: "",
    specifications: { dimensions: "42 cm chain + 5 cm extender; 1.5 cm pendant", weight: "4 g", material: "Brass with glass accents", finish: "Gold tone", closure: "Lobster clasp" },
  },
  {
    name: "Petal Signet Ring", image: "rings", price: "8,500", sku: "RR-R001", category: "Rings", edit: "new-arrivals",
    description: "A softly sculpted ring with a botanical spirit. Its considered proportions make a quiet statement on their own or add a little character to a stack you have made your own.",
    includes: "One ring", unitLabel: "per piece", sizeOptions: ["6", "7", "8"], sizeLabel: "Ring size (US)",
    specifications: { dimensions: "8 mm face; 3 mm band width", weight: "4 g", material: "Brass with glass accents", finish: "Gold tone", closure: "Slip on" },
  },
  {
    name: "Soft Light Ring", image: "rings", price: "7,200", sku: "RR-R002", category: "Rings", edit: "most-loved",
    description: "Warm golden tones and a delicate glimmer. This simple ring adds an intimate finishing touch, whether you wear it alone or alongside the pieces you never take off.",
    includes: "One ring", unitLabel: "per piece", sizeOptions: ["6", "7", "8"], sizeLabel: "Ring size (US)",
    specifications: { dimensions: "6 mm face; 2.5 mm band width", weight: "3 g", material: "Brass with glass accents", finish: "Gold tone", closure: "Slip on" },
  },
  {
    name: "Golden Thread Bracelet", image: "bracelets", price: "9,500", sku: "RR-B001", category: "Bracelets", edit: "new-arrivals",
    description: "A fine golden line at the wrist, finished with a delicate accent. An easy companion to your everyday jewellery, with an adjustable clasp for a comfortable personal fit.",
    includes: "One bracelet", unitLabel: "per piece", sizeOptions: [], sizeLabel: "",
    specifications: { dimensions: "16 cm chain + 3 cm extender", weight: "4 g", material: "Brass with glass accents", finish: "Gold tone", closure: "Lobster clasp" },
  },
  {
    name: "Daydream Bracelet", image: "bracelets", price: "8,200", sku: "RR-B002", category: "Bracelets", edit: "most-loved",
    description: "A delicate bracelet with a softly luminous finish. Wear it with rolled sleeves, layer it with a watch, or keep it as a single, thoughtful detail.",
    includes: "One bracelet", unitLabel: "per piece", sizeOptions: [], sizeLabel: "",
    specifications: { dimensions: "17 cm chain + 3 cm extender", weight: "3.5 g", material: "Brass with glass accents", finish: "Gold tone", closure: "Lobster clasp" },
  },
];

export const products: Product[] = [
  ...earrings,
  ...otherPieces.map((product) => ({ ...product, slug: productSlug(product.name) })),
].map((product) => ({
  ...product,
  description: [
    product.description,
    `The design combines ${product.specifications.material.toLowerCase()} with a smooth metal setting that gives each detail a defined outline. Choose from gold-tone, silver-tone, or rose-gold-tone finishes to complement the jewellery you already wear. ${product.specifications.closure === "Slip on" ? "The slip-on design keeps the silhouette clean and easy to wear." : `A ${product.specifications.closure.toLowerCase()} closure completes the piece, with the fastening kept discreet so the decorative details remain the focus.`}`,
    stylingNotes[product.category],
  ].join("\n\n"),
  compareAtPrice: (Math.ceil(Number(product.price.replaceAll(",", "")) * 1.2 / 100) * 100).toLocaleString("en-IN"),
  shortDescription: shortDescriptions[product.image],
  finishOptions: [
    ...finishes.filter((finish) => finish.name === product.specifications.finish),
    ...finishes.filter((finish) => finish.name !== product.specifications.finish),
  ],
  gallery: [
    { src: productImageSource(product.image), alt: product.name, label: "The full picture", aspectRatio: product.category === "Earrings" ? "1704 / 1762" : "1363 / 1776" },
    { src: productImageSource(product.image), alt: `${product.name} — detail crop`, label: "A closer look", crop: "scale-[1.12] origin-[40%_55%]" },
    { src: productImageSource(product.image), alt: `${product.name} — second detail crop`, label: "In the details", crop: "scale-125 origin-[65%_45%]" },
  ],
}));
