import { Hono } from "hono";
import { cachedJson, getR2Json } from "../lib/r2-cache";
import { Env, errorResponse } from "../types";

export const quranRoutes = new Hono<{ Bindings: Env }>();

quranRoutes.get("/surahs", async (c) => {
  const payload = await getR2Json(c, "v1/quran/surahs.json");
  if (!payload) return errorResponse("NOT_FOUND", "Quran surahs index not found", 404);
  return cachedJson(payload);
});

quranRoutes.get("/surahs/:id", async (c) => {
  const idParam = c.req.param("id");
  if (!/^\d+$/.test(idParam)) {
    return errorResponse("INVALID_PARAM", "Surah id must be an integer between 1 and 114", 400);
  }
  const surahId = Number.parseInt(idParam, 10);
  if (surahId < 1 || surahId > 114) {
    return errorResponse("INVALID_PARAM", "Surah id must be between 1 and 114", 400);
  }

  const payload = await getR2Json(c, `v1/quran/surahs/${surahId}.json`);
  if (!payload) return errorResponse("NOT_FOUND", `Surah ${surahId} not found`, 404);
  return cachedJson(payload);
});
