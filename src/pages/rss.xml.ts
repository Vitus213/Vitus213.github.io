import type { APIRoute } from "astro";
import { published } from "@lib/content";
import { feed } from "@lib/feed";

export const GET: APIRoute = async ({ site }) => feed(site!, await published());
