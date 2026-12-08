import { describe, it, expect } from "vitest";
import { createApp } from "../src/app";

describe("rifq-api core", () => {
  it("GET /v1/health returns 200 with CORS headers", async () => {
    const app = createApp();
    const res = await app.request("/v1/health", {}, { API_DATA: {} as R2Bucket });
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    const body = await res.json();
    expect(body).toEqual({
      status: "ok",
      app: "rifq-api",
      version: "v1",
    });
  });

  it("GET /v1/does-not-exist returns 404 unified error envelope", async () => {
    const app = createApp();
    const res = await app.request("/v1/does-not-exist", {}, { API_DATA: {} as R2Bucket });
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body).toEqual({
      error: {
        code: "NOT_FOUND",
        message: "Route not found",
      },
    });
  });
});
