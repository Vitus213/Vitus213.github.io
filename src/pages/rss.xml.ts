import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { homeDescription } from "@consts";
import { published, href } from "@lib/content";

export const GET: APIRoute = async ({ site }) => rss({
  title: "Home", description: homeDescription, site: site!,
  items: (await published()).map(entry => ({
    title: entry.data.title, description: entry.data.description,
    pubDate: entry.data.date, link: href(entry) + "/",
  })),
});
