import { CONTACT_EMAIL, CONTACT_PHONE } from "./contact";
import { PUBLIC_SITE_URL } from "./site-url";

export const organizationId = PUBLIC_SITE_URL + "/#organization";

export const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": organizationId,
  name: "Dongxin Machinery",
  url: PUBLIC_SITE_URL + "/",
  email: CONTACT_EMAIL,
  telephone: CONTACT_PHONE,
  address: {
    "@type": "PostalAddress",
    streetAddress: "No. 50, Daqiao Branch Road, Hangbu Town, Kecheng District",
    addressLocality: "Quzhou",
    addressRegion: "Zhejiang",
    addressCountry: "CN",
  },
};

export function breadcrumbData(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: PUBLIC_SITE_URL + path,
    })),
  };
}
