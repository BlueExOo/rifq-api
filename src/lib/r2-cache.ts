import { Context } from "hono";
import { Env } from "../types";

export const EDGE_CACHE_CONTROL = "public, max-age=86400, s-maxage=604800";

export async function getR2Json<T>(
  c: Context<{ Bindings: Env }>,
  key: string,
): Promise<T | null> {
  const cacheStorage = typeof caches !== "undefined" ? (caches as unknown as { default?: Cache }) : undefined;
  const edgeCache = cacheStorage?.default;
  const cacheKey = new Request(`https://r2-cache.rifqapp.online/${key}`);

  if (edgeCache) {
    const cached = await edgeCache.match(cacheKey);
    if (cached) {
      return (await cached.json()) as T;
    }
  }

  const obj = await c.env.API_DATA.get(key);
  if (!obj) return null;

  const text = await obj.text();
  const parsed = JSON.parse(text) as T;

  if (edgeCache) {
    const res = new Response(text, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": EDGE_CACHE_CONTROL,
      },
    });
    c.executionCtx?.waitUntil(edgeCache.put(cacheKey, res));
  }

  return parsed;
}

export function cachedJson(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": EDGE_CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
