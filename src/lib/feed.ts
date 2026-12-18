import rss from "@astrojs/rss";
import { homeDescription, siteName } from "@consts";
import { href, type Article } from "./content";

export function feed(site: URL, entries: Article[], title = siteName) {
  return rss({ title, description: homeDescription, site,
    items: entries.map(entry => ({
      title: entry.data.title, description: entry.data.description, pubDate: entry.data.date,
      link: href(entry) + "/",
    })),
  });
}
