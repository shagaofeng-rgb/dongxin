import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "@/lib/catalogue";
import { PromoRow, ResourceCard } from "@/components/site-blocks";

const kinds: Record<string, { title: string; description: string }> = {
  videos: {
    title: "Videos",
    description: "Check available operation and maintenance resources for Dongxin rotary valves and contact the team for video guidance.",
  },
  downloads: {
    title: "Product Datasheets",
    description: "Request the latest product datasheet for a specific Dongxin rotary valve, including size, construction and options.",
  },
  "technical-drawings": {
    title: "Technical Drawings",
    description: "Request a Dongxin rotary valve drawing to check dimensions and connection details for your installation.",
  },
  glossary: {
    title: "Glossary",
    description: "Read definitions of rotary airlocks, bulk density, rotors, shaft seals and conveying rates.",
  },
};

const glossary = [
  ["Airlock", "Equipment used to separate areas with different pressure conditions while transferring material."],
  ["Bulk Density", "The mass of a bulk material divided by the volume it occupies, including the spaces between particles."],
  ["Conveying Rate", "The quantity of material transported over a given period, expressed with a defined mass or volume unit."],
  ["Rotor", "The rotating component inside a rotary valve that carries material through the housing."],
  ["Shaft Seal", "A sealing arrangement at the point where a rotating shaft passes through the housing."],
];

type Props = { params: Promise<{ kind: string }> };

export function generateStaticParams() {
  return Object.keys(kinds).map(kind => ({ kind }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params;
  const page = kinds[kind];
  if (!page) notFound();
  return { ...page, alternates: { canonical: "/resources/" + kind } };
}

export default async function ResourceCategory({ params }: Props) {
  const { kind } = await params;
  const page = kinds[kind];
  if (!page) notFound();
  const datasheets = kind === "downloads";

  return <div className="shell">
    <h1 className="page-heading">{page.title}</h1>
    <nav className="tabs" aria-label="Resource categories">
      {Object.entries(kinds).map(([slug, resource]) =>
        <Link href={"/resources/" + slug} className={kind === slug ? "active" : undefined} key={slug}>{resource.title}</Link>
      )}
    </nav>
    {kind === "videos" ? <section className="resource-sections">
      <div className="empty-state">
        <h2>No product videos are currently published.</h2>
        <p>For product operation and maintenance information, contact our team.</p>
        <Link className="button button-blue" href="/contact">Contact our team</Link>
      </div>
    </section> : kind === "glossary" ? <section className="resource-sections glossary-list">
      {glossary.map(([term, definition]) => <section key={term}><h2>{term}</h2><p>{definition}</p></section>)}
    </section> : <section className="resource-sections">
      <p>Select a valve to request the current {datasheets ? "datasheet" : "drawing"} from our team.</p>
      <div className="resource-cards">
        {products.map(product => <ResourceCard product={product} type={datasheets ? "Datasheet" : "Technical Drawing"} key={product.slug}/>)}
      </div>
    </section>}
    <PromoRow/>
  </div>;
}
