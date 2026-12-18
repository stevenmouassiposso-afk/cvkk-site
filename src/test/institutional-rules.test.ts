import { describe, it, expect } from "vitest";
import { nationalStats, objectives, priorities } from "@/lib/site-content";
import { canPublish, concernSchema } from "@/lib/editorial-schema";
describe("Institutional rules", () => {
  it("uses 544270 square kilometres as territorial area", () =>
    expect(nationalStats[0]?.value).toBe(544270));
  it("uses 2400 kilometres of extent", () => expect(nationalStats[1]?.value).toBe(2400));
  it("records 31.5 million inhabitants", () => expect(nationalStats[2]?.value).toBe(31500000));
  it("records ten provinces including Kinshasa", () => expect(nationalStats[3]?.value).toBe(10));
  it("records 41 territories", () => expect(nationalStats[4]?.value).toBe(41));
  it("records 166 ETDs", () => expect(nationalStats[5]?.value).toBe(166));
  it("sets food transfer target at one million tonnes", () =>
    expect(objectives[0]?.value).toBe(1000000));
  it("sets employment target at 500000 jobs", () => expect(objectives[1]?.value).toBe(500000));
  it("sets additional forest target above 100000 square kilometres", () =>
    expect(objectives[2]?.value).toBe(100000));
  it("has seven strategic priorities", () => expect(priorities).toHaveLength(7));
  it("prevents ordinary editors from publishing", () =>
    expect(canPublish(false, "published", "Verified source")).toBe(false));
  it("requires a validator to publish", () =>
    expect(canPublish(true, "published", "Verified source")).toBe(true));
  it("keeps review-stage content private", () =>
    expect(canPublish(true, "review", "Verified source")).toBe(false));
  it("does not publish a document without a file", () =>
    expect(canPublish(true, "published", "Verified source", false)).toBe(false));
  it("does not publish content without a source", () =>
    expect(canPublish(true, "published", "")).toBe(false));
  it("allows an anonymous concern without contact details", () =>
    expect(
      concernSchema.parse({
        category: "Droits",
        territory: "Kinshasa",
        description: "Une préoccupation communautaire.",
      }).contact,
    ).toBe(""));
});
