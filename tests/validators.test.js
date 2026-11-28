// Tests for src/lib/validators.js: the Zod rules that check user input.
// They confirm that good input is accepted (and cleaned up)
// and that bad input is rejected.

import { describe, it, expect } from "vitest";
import {
  createKeySchema,
  listQuotesSchema,
  usageQuerySchema,
} from "@/lib/validators";

describe("createKeySchema", () => {
  it("accepts valid input and cleans it up", () => {
    const result = createKeySchema.safeParse({
      name: "  My app ",
      email: " ME@Example.com ",
    });
    expect(result.success).toBe(true);
    expect(result.data.name).toBe("My app");
    expect(result.data.email).toBe("me@example.com");
  });

  it("rejects an invalid email", () => {
    const result = createKeySchema.safeParse({ name: "App", email: "abc" });
    expect(result.success).toBe(false);
  });

  it("rejects a missing name", () => {
    const result = createKeySchema.safeParse({ email: "me@example.com" });
    expect(result.success).toBe(false);
  });

  it("rejects a name longer than 50 characters", () => {
    const result = createKeySchema.safeParse({
      name: "a".repeat(51),
      email: "me@example.com",
    });
    expect(result.success).toBe(false);
  });
});

describe("listQuotesSchema", () => {
  it("applies defaults when nothing is sent", () => {
    const result = listQuotesSchema.parse({});
    expect(result).toMatchObject({ page: 1, limit: 5 });
  });

  it("converts text from the URL into numbers", () => {
    const result = listQuotesSchema.parse({ page: "2", limit: "3" });
    expect(result).toMatchObject({ page: 2, limit: 3 });
  });

  it("rejects a limit above 20", () => {
    expect(listQuotesSchema.safeParse({ limit: "21" }).success).toBe(false);
  });

  it("rejects page 0", () => {
    expect(listQuotesSchema.safeParse({ page: "0" }).success).toBe(false);
  });
});

describe("usageQuerySchema", () => {
  it("defaults to 7 days", () => {
    expect(usageQuerySchema.parse({}).days).toBe(7);
  });

  it("rejects 0 and 31 days", () => {
    expect(usageQuerySchema.safeParse({ days: "0" }).success).toBe(false);
    expect(usageQuerySchema.safeParse({ days: "31" }).success).toBe(false);
  });
});