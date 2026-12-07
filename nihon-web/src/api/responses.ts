import { z } from "zod";

// Checking what the API sends before the pages use it: each endpoint's response is parsed with a schema (its type is
// derived from the schema), so a response the page can't use becomes an InvalidResponseError the page shows as a
// message, instead of a crash halfway through drawing.

/** A response that doesn't have the shape its page needs. `issues` says which fields were wrong, for debugging. */
export class InvalidResponseError extends Error {
  readonly endpoint: string;
  readonly issues: string;
  constructor(endpoint: string, issues: string) {
    super(`The response from ${endpoint} was not what the page expects.`);
    this.name = "InvalidResponseError";
    this.endpoint = endpoint;
    this.issues = issues;
  }
}

/** `data` as `schema` describes it, or an InvalidResponseError naming `endpoint`. */
export function parseResponse<Schema extends z.ZodType>(schema: Schema, data: unknown, endpoint: string): z.output<Schema> {
  const result = schema.safeParse(data);
  if (!result.success) throw new InvalidResponseError(endpoint, z.prettifyError(result.error));
  return result.data;
}

const NUMERIC_TEXT = /^-?\d+(\.\d+)?$/;

/** A number, also when the database sent it as text (Postgres returns COUNT, SUM and BIGSERIAL ids as strings). */
export const numeric = z.union([z.number(), z.string().regex(NUMERIC_TEXT).transform(Number)]);

/** A field the API may leave out or send as null: either way it reads as not there (undefined). */
export const maybe = <Schema extends z.ZodType>(schema: Schema) =>
  schema.nullish().transform(value => value ?? undefined).optional();
