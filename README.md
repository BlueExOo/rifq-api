# Rifq Public Islamic API (`rifq-api`)

A free, fast, unified read-only Islamic REST API built to help developers build Quran, Adhkar, Hadith, and Islamic knowledge apps without piecing together fragmented data sources.

- **Base URL:** `https://api.rifqapp.online`
- **Interactive Docs (EN):** https://rifqapp.online/en/developers
- **التوثيق التفاعلي (AR):** https://rifqapp.online/ar/developers
- **OpenAPI 3.1 Spec:** https://api.rifqapp.online/v1/openapi.json
- **Auth:** None required (open public access, CORS `*`)
- **Rate Limit:** 60 requests / minute per IP

---

## Endpoints (`v1`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/v1/health` | Service health check |
| `GET` | `/v1/openapi.json` | Machine-readable OpenAPI 3.1 specification |
| `GET` | `/v1/quran/surahs` | List all 114 Quran surahs (Arabic & English names, ayah counts) |
| `GET` | `/v1/quran/surahs/{id}` | Get a surah and its ayahs (`1`–`114`) |
| `GET` | `/v1/adhkar/categories` | List all adhkar categories |
| `GET` | `/v1/adhkar?lang={lang}` | List all adhkar (`ar`, `en`, `bn`, `de`, `fr`, `id`, `ms`, `tr`, `ur`) |
| `GET` | `/v1/adhkar/{category}?lang={lang}` | Get adhkar for a specific category (e.g. `morning`, `evening`, `sleep`) |
| `GET` | `/v1/hadith?page=1&limit=20` | Paginated hadiths (optional `&category=`) |
| `GET` | `/v1/names` | The 99 Names of Allah with meanings and Quran references |
| `GET` | `/v1/why?page=1&limit=20` | Paginated Why Encyclopedia Q&A entries |
| `GET` | `/v1/worship` | Prayer steps, wudu steps, rulings, FAQs, mistakes & quizzes |

---

## Quick Start

### cURL
```bash
curl -s "https://api.rifqapp.online/v1/quran/surahs/1" | jq .
curl -s "https://api.rifqapp.online/v1/adhkar/morning?lang=ar" | jq .
```

### JavaScript / TypeScript
```js
const res = await fetch("https://api.rifqapp.online/v1/names");
const { data, meta } = await res.json();
console.log(meta.count, data[0]);
```

### Python
```python
import requests

res = requests.get("https://api.rifqapp.online/v1/adhkar/morning", params={"lang": "en"}, timeout=10)
items = res.json()["data"]
print(len(items))
```

### Dart / Flutter
```dart
import 'dart:convert';
import 'package:http/http.dart' as http;

final res = await http.get(Uri.parse('https://api.rifqapp.online/v1/quran/surahs/1'));
final surah = jsonDecode(res.body)['data'];
```

---

## Response Format & Errors

All successful responses return a consistent JSON envelope:

```json
{
  "data": [],
  "meta": {
    "version": "v1",
    "count": 99
  }
}
```

Errors return a structured `{ error: { code, message } }` payload:

| HTTP | Code | Description |
| :--- | :--- | :--- |
| `400` | `INVALID_PARAM` | Invalid parameter (e.g. surah ID outside `1`–`114` or unsupported `lang`) |
| `404` | `NOT_FOUND` | Unknown route or category |
| `429` | `RATE_LIMITED` | Rate limit exceeded (60 req/min per IP) |
| `500` | `INTERNAL_ERROR` | Unexpected server error |

---

## Local Development

```bash
npm install
npm test
npm run typecheck
npm run dev
```

---

## About Rifq

Built by the team behind **Rifq** ([rifqapp.online](https://rifqapp.online)) — a calm daily companion for the Holy Quran, Adhkar, prayer times, and Qibla direction.
