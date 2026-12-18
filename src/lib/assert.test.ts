import { describe, expect, it } from "vitest";

import { assertDefined } from "@/lib/assert";

describe("assertDefined", () => {
  it("passes for defined values, including falsy ones", () => {
    expect(() => assertDefined(0)).not.toThrow();
    expect(() => assertDefined("")).not.toThrow();
    expect(() => assertDefined(false)).not.toThrow();
  });

  it.each([null, undefined])("throws for %s", (value) => {
    expect(() => assertDefined(value)).toThrow("Expected value to be defined");
  });

  it("uses the custom message", () => {
    expect(() => assertDefined(null, "participant not found")).toThrow(
      "participant not found",
    );
  });
});
