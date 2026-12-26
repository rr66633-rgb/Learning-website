import { expect, it } from "vitest";
import { partyRouter, bookingInput } from "./partyBookings";
import { slotHasStarted } from "../shared/birthdayCatalog";
import type { TrpcContext } from "./_core/context";

const party = {
  date: "2099-01-05",
  slot: "10:00–12:00",
  theme: "alice",
  kids: 15,
  decor: "none",
  cake: "own",
  style: "classic",
  flavor: "vanilla",
  quantities: {},
} as const;
const data = { party, name: "Test Parent", phone: "0500000000", total: 97500 };
const guest = partyRouter.createCaller({ user: null } as TrpcContext);
it("only admins can view contacts or release bookings", async () => {
  await expect(guest.month("2099-01")).rejects.toMatchObject({ code: "FORBIDDEN" });
  await expect(guest.list(0)).rejects.toMatchObject({ code: "FORBIDDEN" });
  await expect(
    guest.update({ id: 1, status: "cancelled" })
  ).rejects.toMatchObject({ code: "FORBIDDEN" });
});
it("requires a valid name and mobile and rejects client price changes", async () => {
  for (const patch of [
    { phone: "123" },
    { name: "  " },
    { status: "confirmed" },
  ])
    expect(bookingInput.safeParse({ ...data, ...patch }).success).toBe(false);
  await expect(guest.reserve({ ...data, total: 1 })).rejects.toMatchObject({
    code: "BAD_REQUEST",
  });
});
it("closes slots at their Saudi start time", () => {
  expect(
    slotHasStarted(party.date, party.slot, Date.parse("2099-01-05T06:59:59Z"))
  ).toBe(false);
  expect(
    slotHasStarted(party.date, party.slot, Date.parse("2099-01-05T07:00:00Z"))
  ).toBe(true);
});
