import { Hono } from "hono";
import { paginate } from "../lib/pagination";
import { cachedJson, getR2Json } from "../lib/r2-cache";
import { Env, errorResponse } from "../types";

type ListEnvelope = {
  data: Array<Record<string, unknown>>;
  meta: { version: string; count: number };
};

export const contentRoutes = new Hono<{ Bindings: Env }>();

contentRoutes.get("/hadith", async (c) => {
  const payload = await getR2Json<ListEnvelope>(c, "v1/hadith/all.json");
  if (!payload) return errorResponse("NOT_FOUND", "Hadith dataset not found", 404);

  const category = c.req.query("category");
  const items = category
    ? payload.data.filter((h) => h.categoryId === category)
    : payload.data;

  return cachedJson(paginate(items, c.req.query("page"), c.req.query("limit")));
});

contentRoutes.get("/names", async (c) => {
  const payload = await getR2Json(c, "v1/names/all.json");
  if (!payload) return errorResponse("NOT_FOUND", "Names of Allah dataset not found", 404);
  return cachedJson(payload);
});

contentRoutes.get("/why", async (c) => {
  const payload = await getR2Json<ListEnvelope>(c, "v1/why/all.json");
  if (!payload) return errorResponse("NOT_FOUND", "Why encyclopedia dataset not found", 404);
  return cachedJson(paginate(payload.data, c.req.query("page"), c.req.query("limit")));
});

contentRoutes.get("/worship", async (c) => {
  const payload = await getR2Json(c, "v1/worship/all.json");
  if (!payload) return errorResponse("NOT_FOUND", "Worship dataset not found", 404);
  return cachedJson(payload);
});
