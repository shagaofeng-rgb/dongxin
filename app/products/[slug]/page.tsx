import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { products } from "@/lib/catalogue";
import { PUBLIC_SITE_URL } from "@/lib/site-url";
import { ProductDetail } from "@/components/product-detail";
import { StructuredData } from "@/components/structured-data";
import { organizationId, breadcrumbData } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const path = "/products/" + product.slug;
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Dongxin Machinery",
      title: product.name,
      description: product.summary,
      url: path,
      images: [{ url: product.image, alt: product.name + " catalogue image" }],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const path = "/products/" + product.slug;
  return <>
    <StructuredData value={{
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": PUBLIC_SITE_URL + path + "#product",
      url: PUBLIC_SITE_URL + path,
      name: product.name,
      model: product.name,
      image: new URL(product.image, PUBLIC_SITE_URL).href,
      description: product.summary,
      category: product.category,
      brand: { "@type": "Brand", name: "Dongxin Machinery" },
      manufacturer: { "@id": organizationId },
      additionalProperty: product.specifications.map(({ label, value }) => ({ "@type": "PropertyValue", name: label, value })),
    }}/>
    <StructuredData value={breadcrumbData([
      { name: "Home", path: "/" },
      { name: "Rotary Valves", path: "/products" },
      { name: product.name, path },
    ])}/>
    <ProductDetail product={product}/>
  </>;
}
