import { getCollection } from "astro:content";

function month(value: Date | string) {
  return typeof value === "string" ? value : value.toLocaleString("en-US", {
    month: "short", year: "numeric", timeZone: "UTC",
  });
}

export async function experience(section: "work" | "education") {
  const entries = (await getCollection(section))
    .sort((a,b) => b.data.dateStart.getTime() - a.data.dateStart.getTime())
    .map(entry => {
      const data = entry.data;
      return {
        entry, period: month(data.dateStart) + " – " + month(data.dateEnd),
        ...("company" in data ? { group: data.category, name: data.company, role: data.role }
          : { group: "Education", name: data.institution, role: data.degree }),
      };
    });
  return Object.groupBy(entries, item => item.group);
}
