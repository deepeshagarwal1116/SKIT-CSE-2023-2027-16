export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Validate `data` with a zod schema and return the parsed value, or throw a 400 with the first problem.
export function parse(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (!result.success) {
    throw new HttpError(400, result.error.issues[0]?.message || "Invalid request.");
  }
  return result.data;
}
