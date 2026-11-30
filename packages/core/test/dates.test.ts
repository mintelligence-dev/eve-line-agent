import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addDays, bangkokNow, isBookableDay, thaiDate, today } from "../src/dates";

describe("Bangkok dates", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // 23:30 UTC on 19 Nov is already 06:30 on 20 Nov in Bangkok.
    vi.setSystemTime(new Date("2026-11-19T23:30:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("reads the clock in Bangkok time", () => {
    expect(bangkokNow()).toBe("2026-11-20T06:30");
    expect(today()).toBe("2026-11-20");
  });

  it("adds days across a month end", () => {
    expect(addDays("2026-11-29", 3)).toBe("2026-12-02");
  });

  it("writes a day, and a day with a time, in Thai", () => {
    expect(thaiDate("2026-11-20")).toBe("ศุกร์ 20 พ.ย. 69");
    expect(thaiDate("2026-11-20T10:00")).toBe("ศุกร์ 20 พ.ย. 69 10:00 น.");
  });

  it("lets a customer book from tomorrow to 90 days ahead", () => {
    expect(isBookableDay("2026-11-20")).toBe(false);
    expect(isBookableDay("2026-11-21")).toBe(true);
    expect(isBookableDay(addDays("2026-11-20", 90))).toBe(true);
    expect(isBookableDay(addDays("2026-11-20", 91))).toBe(false);
    expect(isBookableDay("21/11/2026")).toBe(false);
  });
});
