import { alertsEnabled, sendAlert } from "./partyAlerts";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { and, desc, eq, isNotNull, like } from "drizzle-orm";
import { partyAlerts, partyBookings as table } from "../drizzle/schema";
import {
  calculateParty,
  partyDescription,
  slotHasStarted,
} from "../shared/birthdayCatalog";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { requestSchema } from "./birthdayQuote";

async function database() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "SERVICE_UNAVAILABLE" });
  return db;
}
export const bookingInput = z
  .object({
    name: z.string().trim().min(2).max(100),
    phone: z
      .string()
      .trim()
      .regex(/^(?:05|\+?9665)\d{8}$/),
    party: requestSchema,
    notify: z.boolean().optional(),
    total: z.number().int(),
  })
  .strict();

export const partyRouter = router({
  alerts: publicProcedure.query(() => alertsEnabled()),
  availability: publicProcedure
    .input(z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/))
    .query(async ({ input }) => {
      const db = await database();
      return db
        .select({ date: table.partyDate, slot: table.slot })
        .from(table)
        .where(
          and(like(table.partyDate, input + "-%"), isNotNull(table.activeSlot))
        );
    }),
  reserve: publicProcedure.input(bookingInput).mutation(async ({ input }) => {
    const { name, phone, party } = input;
    const { date, slot } = party;
    if (slotHasStarted(date, slot)) throw new TRPCError({ code: "CONFLICT" });
    let quote;
    try {
      quote = calculateParty(party);
    } catch {
      throw new TRPCError({ code: "BAD_REQUEST" });
    }
    if (input.total !== quote.total)
      throw new TRPCError({ code: "BAD_REQUEST" });
    const db = await database();
    const [taken] = await db
      .select({ id: table.id })
      .from(table)
      .where(eq(table.activeSlot, date + "/" + slot))
      .limit(1);
    if (taken) throw new TRPCError({ code: "CONFLICT" });
    try {
      const values = {
        partyDate: date,
        slot,
        activeSlot: null,
        name,
        phone,
        details: partyDescription(party, quote),
        total: quote.total,
        deposit: quote.deposit,
      };
      const [result] = await db.insert(table).values(values);
      const id = result.insertId;
      if (alertsEnabled()) {
        try {
          await db
            .insert(partyAlerts)
            .values({ bookingId: id, optedIn: input.notify ? 1 : 0 });
          void sendAlert(id, "team");
          if (input.notify) void sendAlert(id, "received");
        } catch {
          console.warn("Unable to record WhatsApp consent for booking", id);
        }
      }
      return { id };
    } catch (e) {
      const err = e as { code?: string; cause?: { code?: string } };
      if ((err.cause?.code ?? err.code) === "ER_DUP_ENTRY")
        throw new TRPCError({ code: "CONFLICT" });
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    }
  }),
  month: adminProcedure
    .input(z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/))
    .query(async ({ input }) => {
      const db = await database();
      return db
        .select()
        .from(table)
        .where(like(table.partyDate, input + "-%"))
        .orderBy(table.partyDate, table.slot, desc(table.id));
    }),
  list: adminProcedure
    .input(z.number().int().nonnegative())
    .query(async ({ input }) => {
      const db = await database();
      return db
        .select()
        .from(table)
        .orderBy(desc(table.id))
        .limit(21)
        .offset(input * 20);
    }),
  update: adminProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
        status: z.enum(["confirmed", "cancelled"]),
      })
    )
    .mutation(async ({ input }) => {
      const db = await database();
      const [row] = await db.select().from(table).where(eq(table.id, input.id));
      const confirm = input.status === "confirmed";
      if (
        !row ||
        row.status === "cancelled" ||
        (confirm &&
          (row.status !== "pending" || slotHasStarted(row.partyDate, row.slot)))
      )
        throw new TRPCError({ code: "CONFLICT" });
      try {
        // The existing unique key also protects simultaneous confirmations.
        const [r] = await db
          .update(table)
          .set({
            status: input.status,
            activeSlot: confirm ? row.partyDate + "/" + row.slot : null,
          })
          .where(and(eq(table.id, input.id), eq(table.status, row.status)));
        if (!r.affectedRows) throw new TRPCError({ code: "CONFLICT" });
      } catch (e) {
        const err = e as { code?: string; cause?: { code?: string } };
        if ((err.cause?.code ?? err.code) === "ER_DUP_ENTRY")
          throw new TRPCError({ code: "CONFLICT" });
        throw e;
      }
      if (confirm) void sendAlert(row.id, "confirmed");
      return { success: true };
    }),
});
