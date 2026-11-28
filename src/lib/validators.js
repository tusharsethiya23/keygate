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