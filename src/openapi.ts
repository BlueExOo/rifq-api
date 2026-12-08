import { SUPPORTED_ADHKAR_LANGS } from "./routes/adhkar";

export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "Rifq Public Islamic API",
    version: "1.0.0",
    description:
      "Unified, fast, read-only Islamic data API for Quran, Adhkar, Hadith, Names of Allah, Why Encyclopedia, and Worship guides.",
  },
  servers: [{ url: "https://api.rifqapp.online", description: "Production" }],
  paths: {
    "/v1/health": {
      get: {
        summary: "Health check",
        responses: { "200": { description: "API is healthy" } },
      },
    },
    "/v1/quran/surahs": {
      get: {
        summary: "List all 114 Quran surahs",
        responses: { "200": { description: "Surah summaries" } },
      },
    },
    "/v1/quran/surahs/{id}": {
      get: {
        summary: "Get a surah and its ayahs (1-114)",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1, maximum: 114 },
          },
        ],
        responses: {
          "200": { description: "Surah detail and ayahs" },
          "400": { description: "Invalid surah id" },
        },
      },
    },
    "/v1/adhkar/categories": {
      get: {
        summary: "List adhkar categories",
        responses: { "200": { description: "Adhkar categories" } },
      },
    },
    "/v1/adhkar": {
      get: {
        summary: "List all adhkar in a language",
        parameters: [
          {
            name: "lang",
            in: "query",
            required: false,
            schema: { type: "string", enum: [...SUPPORTED_ADHKAR_LANGS], default: "ar" },
          },
        ],
        responses: {
          "200": { description: "Adhkar items" },
          "400": { description: "Unsupported language" },
        },
      },
    },
    "/v1/adhkar/{category}": {
      get: {
        summary: "Get adhkar for a specific category",
        parameters: [
          { name: "category", in: "path", required: true, schema: { type: "string" } },
          {
            name: "lang",
            in: "query",
            required: false,
            schema: { type: "string", enum: [...SUPPORTED_ADHKAR_LANGS], default: "ar" },
          },
        ],
        responses: {
          "200": { description: "Filtered adhkar items" },
          "404": { description: "Category not found" },
        },
      },
    },
    "/v1/hadith": {
      get: {
        summary: "List hadiths (paginated)",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
          { name: "category", in: "query", schema: { type: "string" } },
        ],
        responses: { "200": { description: "Paginated hadiths" } },
      },
    },
    "/v1/names": {
      get: {
        summary: "Get the 99 Names of Allah",
        responses: { "200": { description: "Names of Allah" } },
      },
    },
    "/v1/why": {
      get: {
        summary: "List Why Encyclopedia entries (paginated)",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
        ],
        responses: { "200": { description: "Paginated Why entries" } },
      },
    },
    "/v1/worship": {
      get: {
        summary: "Get prayer and wudu guides, FAQs, rulings, and quizzes",
        responses: { "200": { description: "Worship guides" } },
      },
    },
  },
} as const;
