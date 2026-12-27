import { notFound, redirect } from "next/navigation";

type Props = {
  params: Promise<{ legacy: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LegacyRoute({ params, searchParams }: Props) {
  const { legacy: [section, action] } = await params;
  let destination: string;

  // Unmapped legacy URLs may only lead to their relevant section.
  switch (section) {
    case "rotary-valves":
      if (action !== "view") notFound();
      destination = "/products";
      break;
    case "rotary-valve-options":
      if (action !== "view") notFound();
      destination = "/options";
      break;
    case "rotary-valve-resources":
      destination = "/resources/downloads";
      break;
    case "rotary-valve-blog":
      destination = "/blog";
      break;
    case "rotary-valve-support":
      destination = "/support";
      break;
    case "job-postings":
      destination = "/careers";
      break;
    case "landing-pages":
    case "niche-markets":
      destination = "/products";
      break;
    default:
      notFound();
  }

  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.append(key, value);
    else value?.forEach(item => query.append(key, item));
  }
  redirect(destination + (query.size ? "?" + query : ""));
}
