import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { message } from "./partyAlerts";
const row = {
  id: 1,
  phone: "0500000000",
  partyDate: "2099-02-02",
  slot: "14:00–16:00",
  status: "pending",
} as const;
beforeEach(() => {
  vi.stubEnv("WA_ENABLED", "1");
  vi.stubEnv("WA_SENDER_NUMBER", "966522222222");
  vi.stubEnv("WA_PHONE_NUMBER_ID", "123");
  vi.stubEnv("WA_GRAPH_VERSION", "v23.0");
  vi.stubEnv("WA_ACCESS_TOKEN", "test-only");
  vi.stubEnv("WA_TEAM_NUMBER", "966546653383");
});
afterEach(() => {
  vi.unstubAllEnvs();
});
it("keeps dispatch disabled without configuration", () => {
  vi.stubEnv("WA_ACCESS_TOKEN", "");
  expect(message(row, "received", true)).toBeUndefined();
  expect(message(row, "team", false)).toBeUndefined();
});
it("alerts staff without customer data even when the customer opts out", () => {
  const payload = message(row, "team", false);
  expect(payload?.to).toBe("966546653383");
  expect(JSON.stringify(payload)).not.toContain("500000000");
  expect(message(row, "received", false)).toBeUndefined();
  expect(
    message({ ...row, status: "confirmed" }, "confirmed", false)
  ).toBeUndefined();
});
it("only sends the matching customer template", () => {
  expect(message(row, "received", true)).toMatchObject({
    to: "966500000000",
    template: { name: "party_request_received" },
  });
  expect(message(row, "confirmed", true)).toBeUndefined();
  const confirmed = { ...row, status: "confirmed" } as const;
  expect(message(confirmed, "confirmed", true)?.template.name).toBe(
    "party_booking_confirmed"
  );
  expect(message(confirmed, "received", true)).toBeUndefined();
  expect(
    message({ ...row, status: "cancelled" }, "received", true)
  ).toBeUndefined();
});
it("never sends to the center's own sender number", () => {
  vi.stubEnv("WA_TEAM_NUMBER", "966522222222");
  expect(message(row, "team", true)).toBeUndefined();
});
