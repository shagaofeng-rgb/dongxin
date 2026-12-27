import { articles, industries, options, products } from "./catalogue";

const systemNames = {
  "bulk-material": "Bulk Material",
  "dust-collector": "Dust Collector",
  "pneumatic-conveying": "Pneumatic Conveying",
  "metering-airlock": "Rotary Airlock",
  "metering-feeding": "Rotary Airlock",
  "rotary-airlock": "Rotary Airlock",
};

const optionCategories = {
  rotors: "Rotors",
  kits: "Kits",
  accessories: "Accessories",
  "conveying-equipment": "Conveying Equipment",
};

const exactPaths: Record<string, string> = {
  "/rotary-valves": "/products",
  "/rotary-valve-options": "/options",
  "/rotary-valve-models": "/models",
  "/model-viewer-intro": "/models",
  "/rotary-valve-resources": "/resources",
  "/rotary-valve-resources/videos": "/resources/videos",
  "/rotary-valve-resources/downloads": "/resources/downloads",
  "/rotary-valve-resources/glossary": "/resources/glossary",
  "/rotary-valve-resources/technicaldrawings": "/resources/technical-drawings",
  "/rotary-valve-blog": "/blog",
  "/rotary-valve-blog/events": "/blog?category=Events",
  "/rotary-valve-blog/experts": "/about",
  "/rotary-valve-blog/faq": "/support?category=FAQs",
  "/rotary-valve-support": "/support",
  "/valve-sizing-tool": "/sizing",
  "/rotary-valve-nfpa": "/compliance",
  "/contact/contact-us": "/contact",
  "/contact/request-a-quote": "/quote",
  "/contact/locate-representative": "/contact/representatives",
  "/contact/airlock-consulting": "/contact/consulting",
  "/contact/request-replacement-valve": "/contact/replacement",
  "/about/aoda": "/about/accessibility",
  "/products/rotary-airlock-series": "/products/airlock-ci-series",
  "/products/precision-feeding-series": "/products/md-series",
  "/products/abrasion-resistant-series": "/products/xtr-ci-series",
  "/products/cdc-md-series": "/products/sanitary-cdc-ci",
  "/rotary-valves/view/ci-series": "/products/airlock-ci-series",
  "/rotary-valves/view/cdc-md-series": "/products/sanitary-cdc-ci",
  "/solutions/food-and-beverage": "/solutions/food-industry",
  "/solutions/chemical-processing": "/solutions/chemical-industry",
  "/solutions/pharmaceutical-and-nutraceutical": "/solutions/pharmaceutical-cosmetics-industry",
  "/solutions/plastics-and-recycling": "/solutions/plastics-industry",
  "/solutions/minerals-and-building-materials": "/solutions/construction-industry",
};

export function publicRedirects() {
  const paths = new Map(Object.entries(exactPaths));

  for (const product of products) paths.set("/rotary-valves/view/" + product.slug, "/products/" + product.slug);
  for (const industry of industries) paths.set("/rotary-valves/" + industry.slug, "/solutions/" + industry.slug);
  for (const option of options) paths.set("/rotary-valve-options/view/" + option.slug, "/options/" + option.slug);
  for (const article of articles) paths.set("/rotary-valve-blog/read/title/" + article.slug, "/blog/" + article.slug);
  for (const [slug, system] of Object.entries(systemNames)) {
    const filter = system === "Rotary Airlock" ? "type" : "system";
    paths.set("/rotary-valves/" + slug, "/products?" + filter + "=" + encodeURIComponent(system));
  }
  for (const [slug, category] of Object.entries(optionCategories)) {
    paths.set("/rotary-valve-options/" + slug, "/options?category=" + encodeURIComponent(category));
  }

  return [...paths].map(([source, destination]) => ({ source, destination, permanent: true }));
}
