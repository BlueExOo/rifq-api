import { describe, it, expect } from "vitest";
import { createApp } from "../src/app";

describe("GET /v1/openapi.json", () => {
  it("returns valid OpenAPI 3.1 spec with api.rifqapp.online server and all v1 paths", async () => {
    const app = createApp();
    const res = await app.request("/v1/openapi.json", {}, { API_DATA: {} as R2Bucket });
    expect(res.status).toBe(200);
    const spec = (await res.json()) as {
      openapi: string;
      servers: Array<{ url: string }>;
      paths: Record<string, unknown>;
    };
    expect(spec.openapi).toBe("3.1.0");
    expect(spec.servers[0].url).toBe("https://api.rifqapp.online");
    expect(Object.keys(spec.paths)).toEqual(
      expect.arrayContaining([
        "/v1/health",
        "/v1/quran/surahs",
        "/v1/quran/surahs/{id}",
        "/v1/adhkar",
        "/v1/adhkar/categories",
        "/v1/adhkar/{category}",
        "/v1/hadith",
        "/v1/names",
        "/v1/why",
        "/v1/worship",
      ]),
    );
  });
});
