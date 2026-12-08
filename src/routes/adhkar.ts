import { Hono } from "hono";
import { cachedJson, getR2Json } from "../lib/r2-cache";
import { Env, errorResponse } from "../types";

export const SUPPORTED_ADHKAR_LANGS = [
  "ar",
  "en",
  "bn",
  "de",
  "fr",
  "id",
  "ms",
  "tr",
  "ur",
] as const;

type AdhkarEnvelope = {
  data: Array<{ categoryId: string } & Record<string, unknown>>;
  meta: { version: string; count: number };
};

export const adhkarRoutes = new Hono<{ Bindings: Env }>();

function resolveLang(langParam?: string): string | null {
  const lang = (langParam ?? "ar").toLowerCase();
  return (SUPPORTED_ADHKAR_LANGS as readonly string[]).includes(lang) ? lang : null;
}

adhkarRoutes.get("/categories", async (c) => {
  const payload = await getR2Json(c, "v1/adhkar/categories.json");
  if (!payload) return errorResponse("NOT_FOUND", "Adhkar categories not found", 404);
  return cachedJson(payload);
});

adhkarRoutes.get("/", async (c) => {
  const lang = resolveLang(c.req.query("lang"));
  if (!lang) {
    return errorResponse(
      "INVALID_PARAM",
      `Unsupported lang. Supported: ${SUPPORTED_ADHKAR_LANGS.join(", ")}`,
      400,
    );
  }
  const payload = await getR2Json<AdhkarEnvelope>(c, `v1/adhkar/${lang}.json`);
  if (!payload) return errorResponse("NOT_FOUND", "Adhkar dataset not found", 404);
  return cachedJson(payload);
});

adhkarRoutes.get("/:category", async (c) => {
  const lang = resolveLang(c.req.query("lang"));
  if (!lang) {
    return errorResponse(
      "INVALID_PARAM",
      `Unsupported lang. Supported: ${SUPPORTED_ADHKAR_LANGS.join(", ")}`,
      400,
    );
  }
  const category = c.req.param("category");
  const payload = await getR2Json<AdhkarEnvelope>(c, `v1/adhkar/${lang}.json`);
  if (!payload) return errorResponse("NOT_FOUND", "Adhkar dataset not found", 404);

  const filtered = payload.data.filter((item) => item.categoryId === category);
  if (filtered.length === 0) {
    return errorResponse("NOT_FOUND", `Adhkar category '${category}' not found`, 404);
  }

  return cachedJson({
    data: filtered,
    meta: { version: "v1", lang, category, count: filtered.length },
  });
});
