import { directories, labels } from "@consts";
import { href, published, type Article } from "./content";

type Directory = keyof typeof directories;
type Link = { title: string; url: string };
type Group = Link & { entries: Article[] };
const link = (entry: Article): Link => ({ title: entry.data.title, url: href(entry) });
const natural = new Intl.Collator("zh-CN", { numeric: true });

// The file path owns the hierarchy. A permalink may outlive several moves.
export function catalog(entries: Article[]) {
  const groups: Record<Directory, Map<string, Group>> = {
    categories: new Map(), series: new Map(), tags: new Map(),
  };
  function add(kind: Directory, key: string, entry: Article) {
    const name = key.split("/").at(-1)!;
    const title = kind === "tags" ? key : labels[name] ?? name;
    const url = "/" + kind + "/" + key.split("/").map(encodeURIComponent).join("/");
    const group = groups[kind].get(key) ?? { title, url, entries: [] as Article[] };
    group.entries.push(entry);
    groups[kind].set(key, group);
    return group;
  }
  const memberships = new Map<Article, { category?: Group; series?: Group; tags: Group[] }>();
  const byProject = new Map<string, Article[]>();
  for (const entry of entries) {
    if (entry.collection !== "blog") continue;
    const folders = entry.filePath!.replace(/^content\//, "").split("/").slice(0, -1);
    const category = folders[0] ? add("categories", folders[0], entry) : undefined;
    const series = folders.length > 1 ? add("series", folders.join("/"), entry) : undefined;
    const tags = [...new Set(entry.data.tags)].map(tag => add("tags", tag, entry));
    memberships.set(entry, { category, series, tags });
    const project = entry.data.project ?? entry.data.category?.toLowerCase();
    if (project) {
      if (!byProject.has(project)) byProject.set(project, []);
      byProject.get(project)!.push(entry);
    }
  }
  for (const group of groups.series.values()) {
    group.entries.sort((a, b) => (a.data.order ?? Infinity) - (b.data.order ?? Infinity)
      || natural.compare(a.filePath!, b.filePath!));
  }
  function context(entry: Article) {
    const { category, series, tags = [] } = memberships.get(entry) ?? {};
    const scores = new Map<Article, number>();
    for (const group of tags) for (const other of group.entries) {
      if (other !== entry && !series?.entries.includes(other)) {
        scores.set(other, (scores.get(other) ?? 0) + 1 / group.entries.length);
      }
    }
    const matches = entry.collection === "projects" ? byProject.get(entry.id) ?? []
      : [...scores.keys()].sort((a, b) => scores.get(b)! - scores.get(a)!);
    const related = matches.slice(0, 3).map(link);
    const items = series?.entries.map(link) ?? [];
    return { category, series, tags, related, items, index: items.findIndex(item => item.url === href(entry)) };
  }
  return { groups, context };
}
export type Context = ReturnType<ReturnType<typeof catalog>["context"]>;

export async function directoryPaths(kind: Directory) {
  const groups = catalog(await published("blog")).groups[kind];
  return [
    { params: { key: undefined }, props: { kind, groups: [...groups.values()] } },
    ...Array.from(groups, ([key, group]) => ({ params: { key }, props: { kind, group } })),
  ];
}
