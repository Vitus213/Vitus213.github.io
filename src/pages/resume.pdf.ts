import type { APIRoute } from "astro";
import { PDFDocument, StandardFonts, PageSizes, rgb } from "pdf-lib";
import { fromMarkdown } from "mdast-util-from-markdown";
import { toString } from "mdast-util-to-string";
import { email, profile } from "@consts";
import { experience } from "@lib/experience";
import { published } from "@lib/content";

export const GET: APIRoute = async ({ site }) => {
  const doc = await PDFDocument.create();
  doc.setTitle(profile.name + " · " + profile.headline);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.12, 0.12, 0.18), accent = rgb(0.38, 0.2, 0.65);
  const margin = 40;
  let page = doc.addPage(PageSizes.A4), y = page.getHeight() - margin;
  const right = page.getWidth() - margin;
  function line(text: string, size = 10, font = regular, color = ink) {
    if (y < margin + size) {
      page = doc.addPage(PageSizes.A4);
      y = page.getHeight() - margin;
    }
    y -= size;
    page.drawText(text, { x: margin, y, size, font, color });
    y -= 4;
  }
  function bullet(text: string) {
    let row = "•";
    for (const word of text.split(/\s+/)) {
      const next = row + " " + word;
      if (regular.widthOfTextAtSize(next, 10) > right - margin - 10) {
        line(row);
        row = "   " + word;
      } else row = next;
    }
    line(row);
    y -= 2;
  }
  line(profile.name, 23, bold);
  line(profile.headline, 13, bold, accent);
  line([email, profile.github, site!.host].join("   /   "));
  for (const section of ["work", "education"] as const) {
    if (section === "education") {
      const personal = (await published("projects")).filter(p =>
        p.collection === "projects" && p.data.role === "Creator" && p.data.order != null);
      if (personal.length) {
        y -= 12;
        line("SELECTED PERSONAL PROJECTS", 11, bold, accent);
        for (const { data } of personal) {
          y -= 6;
          line(data.title + "   /   " + data.tags?.join(" · "), 11, bold);
          bullet(data.description);
        }
      }
    }
    for (const [title, items] of Object.entries(await experience(section))) {
      y -= 12;
      line(title.toUpperCase(), 11, bold, accent);
      for (const { name, role, period, entry } of items!) {
        y -= 6;
        line(name, 12, bold);
        page.drawText(period, { x: right - regular.widthOfTextAtSize(period, 10), y: y + 4, font: regular, size: 10 });
        line(role, 10, bold);
        for (const node of fromMarkdown(entry.body ?? "").children) {
          if (node.type === "heading") { y -= 8; line(toString(node), 11, bold, accent); }
          if (node.type === "list") for (const item of node.children) bullet(toString(item));
        }
      }
    }
  }
  return new Response(new Uint8Array(await doc.save()), { headers: { "Content-Type": "application/pdf" } });
};
