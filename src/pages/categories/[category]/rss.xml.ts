import type { APIRoute } from "astro";
import { catalog } from "@lib/catalog";
import { published } from "@lib/content";
import { feed } from "@lib/feed";
import { siteName } from "@consts";

export async function getStaticPaths() {
  const { groups } = catalog(await published("blog"));
  return Array.from(groups.categories, ([category, group]) => ({ params: { category }, props: group }));
}
export const GET: APIRoute = ({ site, props }) => feed(site!, props.entries, siteName + " · " + props.title);
