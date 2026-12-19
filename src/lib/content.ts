import { getCollection, type CollectionEntry } from "astro:content";

export type Article = CollectionEntry<"blog" | "projects">;
export const href = (entry: Article) => "/" + entry.collection + "/" + entry.id;
export const iso = (date: Date) => date.toISOString().slice(0, 10);

function newestFirst(a: Article, b: Article) {
  return b.data.date.getTime() - a.data.date.getTime()
    || a.data.dayOrder - b.data.dayOrder
    || a.id.localeCompare(b.id, "en");
}

export async function published(section?: Article["collection"]) {
  const entries = section ? await getCollection(section)
    : (await Promise.all([getCollection("blog"), getCollection("projects")])).flat();
  return entries.filter(entry => !entry.data.draft).sort(newestFirst);
}
