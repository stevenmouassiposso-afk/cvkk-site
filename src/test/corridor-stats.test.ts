import { describe, expect, it } from "vitest";
import { corridorStats } from "@/lib/site-content";

describe("Confirmed corridor statistics", () => {
  it("exposes only the confirmed area and length while city and hub counts await validation", () => {
    expect(corridorStats.map(({ value, unit }) => ({ value, unit }))).toEqual([
      { value: 544270, unit: "km²" },
      { value: 2400, unit: "km" },
    ]);
  });
});
