/**
 * Small helpers shared by the JSON route handlers.
 *
 * Keeping response shaping and body parsing here means route files stay a few
 * lines long and every endpoint answers with a consistent error envelope.
 */

export type ApiError = { error: string };

/** Error responses always share the same `{ error }` shape. */
function errorResponse(message: string, status: number) {
  return Response.json({ error: message } satisfies ApiError, { status });
}

export function ok<T extends Record<string, unknown>>(data: T) {
  return Response.json(data);
}

export function badRequest(message: string) {
  return errorResponse(message, 400);
}

export function notFound(message = "موردی یافت نشد") {
  return errorResponse(message, 404);
}

export function serverError(message: string) {
  return errorResponse(message, 500);
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}
