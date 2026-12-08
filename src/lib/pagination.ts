export function paginate<T>(
  items: T[],
  pageParam?: string,
  limitParam?: string,
) {
  const rawPage = Number.parseInt(pageParam ?? "1", 10);
  const rawLimit = Number.parseInt(limitParam ?? "20", 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit)
    ? Math.min(Math.max(rawLimit, 1), 100)
    : 20;

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const slice = items.slice(start, start + limit);

  return {
    data: slice,
    meta: {
      version: "v1",
      page,
      limit,
      total,
      totalPages,
    },
  };
}
