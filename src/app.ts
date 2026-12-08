import { Hono } from "hono";
import { cors } from "hono/cors";
import { cachedJson } from "./lib/r2-cache";
import { openApiSpec } from "./openapi";
import { adhkarRoutes } from "./routes/adhkar";
import { contentRoutes } from "./routes/content";
import { quranRoutes } from "./routes/quran";
import { Env, errorResponse } from "./types";

export function createApp(): Hono<{ Bindings: Env }> {
  const app = new Hono<{ Bindings: Env }>();

  app.use(
    "*",
    cors({
      origin: "*",
      allowMethods: ["GET", "OPTIONS"],
      allowHeaders: ["Content-Type"],
      maxAge: 86400,
    }),
  );

  app.use("/v1/*", async (c, next) => {
    if (c.env.RATE_LIMITER) {
      const ip = c.req.header("cf-connecting-ip") ?? "anonymous";
      const { success } = await c.env.RATE_LIMITER.limit({ key: ip });
      if (!success) {
        return errorResponse(
          "RATE_LIMITED",
          "Rate limit exceeded. Please slow down and try again shortly.",
          429,
        );
      }
    }
    await next();
  });

  app.get("/v1/health", (c) => {
    return c.json(
      {
        status: "ok",
        app: "rifq-api",
        version: "v1",
      },
      200,
      {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    );
  });

  app.get("/v1/openapi.json", () => cachedJson(openApiSpec));

  app.route("/v1/quran", quranRoutes);
  app.route("/v1/adhkar", adhkarRoutes);
  app.route("/v1", contentRoutes);

  app.notFound(() => errorResponse("NOT_FOUND", "Route not found", 404));

  app.onError((err) => {
    console.error("Unhandled error:", err);
    return errorResponse("INTERNAL_ERROR", "Internal server error", 500);
  });

  return app;
}
