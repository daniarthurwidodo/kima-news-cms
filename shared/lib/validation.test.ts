import { describe, expect, it } from "vitest";
import { z } from "zod";
import { ValidationError } from "./errors";
import { paginationSchema, parseIdParam, parseOrThrow } from "./validation";

describe("parseIdParam", () => {
  it("accepts a positive integer id", () => {
    expect(parseIdParam("42")).toBe("42");
  });

  it.each(["abc", "0", "-1", "1.5", ""])("rejects %j with a field error on id", (raw) => {
    try {
      parseIdParam(raw);
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).fields).toHaveProperty("id");
    }
  });
});

describe("parseOrThrow", () => {
  it("returns the parsed value", () => {
    expect(parseOrThrow(z.object({ judul: z.string().trim() }), { judul: " a " })).toEqual({ judul: "a" });
  });

  it("throws ValidationError with one message per field", () => {
    const schema = z.object({ judul: z.string().min(1), nested: z.object({ n: z.number() }) });
    try {
      parseOrThrow(schema, { judul: "", nested: { n: "x" } });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ValidationError);
      expect(Object.keys((error as ValidationError).fields ?? {})).toEqual(["judul", "nested.n"]);
    }
  });
});

describe("paginationSchema", () => {
  it("defaults to page 1 and pageSize 20", () => {
    expect(parseOrThrow(paginationSchema, {})).toEqual({ page: 1, pageSize: 20 });
  });

  it("reads strings from the query", () => {
    expect(parseOrThrow(paginationSchema, { page: "2", pageSize: "50", q: " natal " })).toEqual({
      page: 2,
      pageSize: 50,
      q: "natal",
    });
  });

  it.each([{ pageSize: "51" }, { page: "0" }, { page: "abc" }])("rejects %o", (query) => {
    expect(() => parseOrThrow(paginationSchema, query)).toThrow(ValidationError);
  });
});
