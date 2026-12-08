export type Env = {
  API_DATA: R2Bucket;
  RATE_LIMITER?: RateLimit;
};

export type ApiErrorCode =
  | "INVALID_PARAM"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export function errorResponse(
  code: ApiErrorCode,
  message: string,
  status: 400 | 404 | 429 | 500,
): Response {
  return Response.json(
    { error: { code, message } },
    {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
