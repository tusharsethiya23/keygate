// Input validation rules (using Zod) for data sent to our API.
// Keeping them in one file means every endpoint checks input the same way.

import { z } from "zod";

// Rules for the body of POST /api/keys
export const createKeySchema = z.object({
  name: z
    .string({ message: "name is required" })
    .trim()
    .min(1, "name cannot be empty")
    .max(50, "name must be 50 characters or less"),
  email: z
    .string({ message: "email is required" })
    .trim()
    .toLowerCase()
    .email("email must be a valid email address"),
});

// Rules for the query string of GET /api/v1/quotes
// e.g. /api/v1/quotes?page=2&limit=5&tag=programming&author=knuth
// z.coerce.number() turns the text from the URL ("2") into a number (2).
export const listQuotesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(20).default(5),
  tag: z.string().trim().toLowerCase().optional(),
  author: z.string().trim().toLowerCase().optional(),
});

// Converts a Zod error into a simple list: [{ field, message }]
export function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}

// Rules for the query string of GET /api/usage
// e.g. /api/usage?days=14   (how many past days to include, 1 to 30)
export const usageQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(30).default(7),
});