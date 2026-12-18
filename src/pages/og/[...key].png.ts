import type { APIRoute } from "astro";
import { resolve } from "node:path";
import sharp from "sharp";
import { flavors } from "@catppuccin/palette";
import { published } from "@lib/content";
import { profile, siteName } from "@consts";

export async function getStaticPaths() {
  const entries = await published();
  return [{ params: { key: "home" }, props: { title: profile.headline, label: "Portfolio" } },
    ...entries.map(entry => ({ params: { key: entry.collection + "/" + entry.id },
      props: { title: entry.data.title, label: entry.collection === "blog" ? "Writing" : "Projects" } })),
  ];
}
const { base, text, mauve } = flavors.mocha.colors;
async function caption(value: string, size: number, color: string) {
  const safe = value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  return sharp({ text: {
    text: "<span foreground=\"" + color + "\">" + safe + "</span>", rgba: true,
    font: "Noto Sans SC Thin, Bold " + size, fontfile: resolve("src/assets/fonts/noto-sc.woff"),
    width: 1010, wrap: "word-char",
  } }).resize({ height: 300, withoutEnlargement: true }).png().toBuffer({ resolveWithObject: true });
}
export const GET: APIRoute = async ({ props, site }) => {
  const title = await caption(props.title, 58, text.hex);
  const png = await sharp({ create: { width: 1200, height: 630, channels: 3, background: base.hex } })
    .composite([
      { input: (await caption(siteName + "   /   " + props.label, 32, mauve.hex)).data, top: 68, left: 84 },
      { input: title.data, top: Math.round(315 - title.info.height / 2), left: 84 },
      { input: (await caption(site!.host, 26, mauve.hex)).data, top: 518, left: 84 },
      { input: await sharp(resolve("public" + profile.avatar)).resize(72).png().toBuffer(), top: 494, left: 1044 },
    ]).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
