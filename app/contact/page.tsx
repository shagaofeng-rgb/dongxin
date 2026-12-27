import type {Metadata} from "next";
import {brand,products} from "@/lib/catalogue";
import {ContactNav} from "@/components/site-blocks";
import {ContactSidebar} from "@/components/contact-sidebar";
import {InquiryForm} from "@/components/site-widgets";
import {CONTACT_EMAIL} from "@/lib/contact";
import {Icon} from "@/components/site-icon";
export const metadata:Metadata={title:"Contact Us",description:"Contact Dongxin Machinery in Quzhou about rotary valves, replacement units, product documents or application support.",alternates:{canonical:"/contact"}};
type Props = { searchParams: Promise<{ product?: string; document?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const params = await searchParams;
  const product = products.find(item => item.slug === params.product);
  const document = params.document;
  const comments = product && typeof document === "string" && ["Technical Drawing", "Datasheet", "Brochure"].includes(document)
    ? "Please send me the " + document.toLowerCase() + " for " + product.name + "."
    : "";
  return <div className="section-white"><div className="editorial-shell"><ContactNav/><section className="quote-content"><h1>{brand.name} — Find Us</h1><p>Discuss rotary valves for metering, feeding and airlock applications in bulk material processing and pneumatic conveying systems.</p><p>Our team can help you organize the requirements for product selection, installation and application support.</p><div className="contact-map"><div><Icon name="person"/><h2>Contact {brand.name}</h2><p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p></div></div><div className="editorial-columns contact-form-section"><div id="inquiry"><h2>General Inquiries</h2><InquiryForm key={comments} comments={comments}/></div><ContactSidebar/></div></section></div></div>;}
