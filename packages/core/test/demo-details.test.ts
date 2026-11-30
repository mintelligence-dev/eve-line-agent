import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { normalizeDemoDetails } from "../src/demo-details";

const base = { company: " Acme ", interest: " Sales solution ", name: " Somchai Jaidee " };

describe("normalizeDemoDetails", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-20T03:00:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("trims the details and drops blank optional values", () => {
    expect(normalizeDemoDetails({ ...base, email: "  ", note: " ", phone: " 081-000-0000 " })).toEqual({
      company: "Acme",
      email: undefined,
      interest: "Sales solution",
      name: "Somchai Jaidee",
      note: undefined,
      phone: "081-000-0000",
      preferredDate: undefined,
      preferredTime: undefined,
    });
  });

  it("needs a phone number or an email", () => {
    expect(() => normalizeDemoDetails(base)).toThrow(/phone number or an email/);
  });

  it("refuses an email that is not one", () => {
    expect(() => normalizeDemoDetails({ ...base, email: "somchai@" })).toThrow(/does not look like an email/);
  });

  it("refuses a preferred day that can't be booked", () => {
    expect(() => normalizeDemoDetails({ ...base, phone: "0810000000", preferredDate: "2026-11-20" })).toThrow(
      /not a day that can be booked/
    );
    expect(normalizeDemoDetails({ ...base, phone: "0810000000", preferredDate: "2026-11-23" }).preferredDate).toBe(
      "2026-11-23"
    );
  });
});
