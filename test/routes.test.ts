import { describe, it, expect } from "vitest";
import { createApp } from "../src/app";

function createMockR2(files: Record<string, unknown>): R2Bucket {
  return {
    async get(key: string) {
      if (!(key in files)) return null;
      const bodyText = JSON.stringify(files[key]);
      return {
        body: bodyText,
        async text() {
          return bodyText;
        },
        async json() {
          return files[key];
        },
      } as unknown as R2ObjectBody;
    },
  } as unknown as R2Bucket;
}

const mockBucket = createMockR2({
  "v1/quran/surahs.json": { data: [{ id: 1, nameAr: "الفاتحة", nameEn: "Al-Fatiha", ayahCount: 7 }], meta: { version: "v1", count: 1 } },
  "v1/quran/surahs/1.json": { data: { id: 1, nameAr: "الفاتحة", ayahs: [{ numberInSurah: 1, textAr: "بِسْمِ اللَّهِ" }] }, meta: { version: "v1", count: 1 } },
  "v1/adhkar/ar.json": { data: [{ id: "m1", categoryId: "morning", textAr: "أصبحنا" }, { id: "e1", categoryId: "evening", textAr: "أمسينا" }], meta: { version: "v1", count: 2 } },
  "v1/adhkar/fr.json": { data: [{ id: "m1", categoryId: "morning", textAr: "أصبحنا", translation: "Nous voici au matin" }], meta: { version: "v1", count: 1 } },
  "v1/adhkar/categories.json": { data: [{ id: "morning", nameAr: "أذكار الصباح", nameEn: "Morning Adhkar" }], meta: { version: "v1", count: 1 } },
  "v1/hadith/all.json": { data: [{ id: "h1", categoryId: "hadith", textAr: "إنما الأعمال بالنيات" }, { id: "h2", categoryId: "hadith", textAr: "الدين النصيحة" }], meta: { version: "v1", count: 2 } },
  "v1/names/all.json": { data: [{ id: "allah", number: 1, nameArabic: "الله" }], meta: { version: "v1", count: 1 } },
  "v1/why/all.json": { data: [{ id: "why_1", title: "حكمة الصلوات" }], meta: { version: "v1", count: 1 } },
  "v1/worship/all.json": { data: { prayerSteps: [{ id: 1 }], wuduSteps: [{ step_number: 1 }] }, meta: { version: "v1", sections: 2 } },
});

describe("rifq-api v1 content routes", () => {
  const app = createApp();

  it("GET /v1/quran/surahs returns list with Cache-Control", async () => {
    const res = await app.request("/v1/quran/surahs", {}, { API_DATA: mockBucket });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("max-age=86400");
    const body = (await res.json()) as { data: unknown[] };
    expect(body.data).toHaveLength(1);
  });

  it("GET /v1/quran/surahs/1 returns surah 1", async () => {
    const res = await app.request("/v1/quran/surahs/1", {}, { API_DATA: mockBucket });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { id: number } };
    expect(body.data.id).toBe(1);
  });

  it("GET /v1/quran/surahs/:id rejects 0, 115, and abc with 400 INVALID_PARAM", async () => {
    for (const invalid of ["0", "115", "abc"]) {
      const res = await app.request(`/v1/quran/surahs/${invalid}`, {}, { API_DATA: mockBucket });
      expect(res.status).toBe(400);
      const body = (await res.json()) as { error: { code: string } };
      expect(body.error.code).toBe("INVALID_PARAM");
    }
  });

  it("GET /v1/adhkar rejects unsupported lang with 400", async () => {
    const res = await app.request("/v1/adhkar?lang=xyz", {}, { API_DATA: mockBucket });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe("INVALID_PARAM");
  });

  it("GET /v1/adhkar/:category filters by category and lang, 404 on unknown category", async () => {
    const ok = await app.request("/v1/adhkar/morning?lang=fr", {}, { API_DATA: mockBucket });
    expect(ok.status).toBe(200);
    const okBody = (await ok.json()) as { data: Array<{ id: string }> };
    expect(okBody.data).toHaveLength(1);
    expect(okBody.data[0].id).toBe("m1");

    const missing = await app.request("/v1/adhkar/unknown?lang=ar", {}, { API_DATA: mockBucket });
    expect(missing.status).toBe(404);
  });

  it("GET /v1/hadith clamps out-of-bounds pagination", async () => {
    const res = await app.request("/v1/hadith?page=0&limit=500", {}, { API_DATA: mockBucket });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { meta: { page: number; limit: number; total: number } };
    expect(body.meta.page).toBe(1);
    expect(body.meta.limit).toBe(100);
    expect(body.meta.total).toBe(2);
  });

  it("GET /v1/names, /v1/why, /v1/worship return 200", async () => {
    for (const path of ["/v1/names", "/v1/why", "/v1/worship"]) {
      const res = await app.request(path, {}, { API_DATA: mockBucket });
      expect(res.status).toBe(200);
    }
  });
});
