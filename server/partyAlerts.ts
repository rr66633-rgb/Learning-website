import { and, eq } from "drizzle-orm";
import { partyAlerts, partyBookings } from "../drizzle/schema";
import { getDb } from "./db";

const templates = {
  received: "party_request_received",
  confirmed: "party_booking_confirmed",
  team: "party_team_alert",
} as const;
type Event = keyof typeof templates;
type Booking = Pick<
  typeof partyBookings.$inferSelect,
  "id" | "phone" | "partyDate" | "slot" | "status"
>;
export function alertsEnabled() {
  const env = process.env;
  return (
    env.WA_ENABLED === "1" &&
    !!env.WA_ACCESS_TOKEN &&
    /^[1-9]\d{7,14}$/.test(env.WA_SENDER_NUMBER ?? "") &&
    /^\d+$/.test(env.WA_PHONE_NUMBER_ID ?? "") &&
    /^v\d+\.\d+$/.test(env.WA_GRAPH_VERSION ?? "")
  );
}
export function message(row: Booking, event: Event, consent: boolean) {
  if (
    !alertsEnabled() ||
    row.status === "cancelled" ||
    (event === "confirmed") !== (row.status === "confirmed")
  )
    return;
  if (event !== "team" && !consent) return;
  const to =
    event === "team" ? process.env.WA_TEAM_NUMBER : "966" + row.phone.slice(-9);
  if (!to || !/^[1-9]\d{7,14}$/.test(to) || to === process.env.WA_SENDER_NUMBER)
    return;
  return {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: templates[event],
      language: { code: "ar" },
      components: [
        {
          type: "body",
          parameters: [String(row.id), row.partyDate, row.slot].map(text => ({
            type: "text",
            text,
          })),
        },
      ],
    },
  };
}

export async function sendAlert(id: number, event: Event) {
  if (!alertsEnabled()) return;
  try {
    const db = await getDb();
    if (!db) return;
    const [record] = await db
      .select({ row: partyBookings, consent: partyAlerts.optedIn })
      .from(partyBookings)
      .innerJoin(partyAlerts, eq(partyAlerts.bookingId, partyBookings.id))
      .where(eq(partyBookings.id, id));
    if (!record) return;
    const payload = message(record.row, event, record.consent === 1);
    if (!payload) return;
    // Claim once, even when multiple app instances handle the same event.
    const [claim] = await db
      .update(partyAlerts)
      .set({ [event]: "sending" })
      .where(
        and(eq(partyAlerts.bookingId, id), eq(partyAlerts[event], "waiting"))
      );
    if (!claim.affectedRows) return;
    let state = "unknown";
    try {
      const response = await fetch(
        "https://graph.facebook.com/" +
          process.env.WA_GRAPH_VERSION +
          "/" +
          process.env.WA_PHONE_NUMBER_ID +
          "/messages",
        {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(8000),
          headers: {
            Authorization: "Bearer " + process.env.WA_ACCESS_TOKEN,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      state =
        response.ok && (await response.json()).messages?.[0]?.id
          ? "accepted"
          : "failed";
    } finally {
      await db
        .update(partyAlerts)
        .set({ [event]: state })
        .where(eq(partyAlerts.bookingId, id));
      if (state !== "accepted")
        console.warn("WhatsApp booking notification", id, event, state);
    }
  } catch {
    console.warn("WhatsApp notification needs review", id, event);
  }
}
