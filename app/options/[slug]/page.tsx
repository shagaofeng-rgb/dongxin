import { optionDescriptions } from "@/lib/catalogue-copy";
import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {options,products} from "@/lib/catalogue";
import {Media,IndustryIcons,SidebarPromos} from "@/components/site-blocks";
import {ProductCard} from "@/components/product-card";
import {Icon} from "@/components/site-icon";
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return options.map(o=>({slug:o.slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const option=options.find(o=>o.slug===slug);if(!option)notFound();return {title:option.name,description:optionDescriptions[slug],openGraph:{type:"website",siteName:"Dongxin Machinery",images:[{url:option.image,alt:option.name+" catalogue image"}]},alternates:{canonical:`/options/${slug}`}};}
export default async function OptionPage({params}:Props){const {slug}=await params;const item=options.find(o=>o.slug===slug);if(!item)notFound();return <div className="shell"><section className="detail-hero option-hero"><Media src={item.image} alt={item.name} priority/><div className="detail-copy"><h1>{item.name}</h1><p>Explore this configuration for your material handling process. Confirm the application, construction material and compatible valve model with the engineering team.</p><Link className="button button-blue button-small" href="/contact"><Icon name="model"/> Request a 3D model</Link></div></section><div className="detail-columns"><div><h2 className="side-heading">Applicable Industries</h2><IndustryIcons/><section className="detail-panel option-materials"><h2>Information:</h2><p>Compatibility and configuration depend on the selected valve and operating conditions.</p><h2>Materials:</h2><ul className="arrow-list">{["Mild steel","Stainless steel","Application-specific wear materials"].map(t=><li key={t}><Icon name="right"/>{t}</li>)}</ul></section></div><aside><h2 className="side-heading">Used in these valves</h2><div className="product-grid" style={{gridTemplateColumns:"repeat(2,minmax(0,1fr))"}}>{products.slice(1,8).map(p=><ProductCard product={p} key={p.slug}/>)}</div><SidebarPromos/></aside></div></div>;}
