import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { and, desc, eq, isNotNull, like, ne } from "drizzle-orm";
import { partyBookings as table } from "../drizzle/schema";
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
    total: z.number().int(),
  })
  .strict();

export const partyRouter = router({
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
    try {
      const [result] = await db
        .insert(table)
        .values({
          partyDate: date,
          slot,
          activeSlot: date + "/" + slot,
          name,
          phone,
          details: partyDescription(party, quote),
          total: quote.total,
          deposit: quote.deposit,
        });
      return { id: result.insertId };
    } catch (e) {
      const err = e as { code?: string; cause?: { code?: string } };
      if ((err.cause?.code ?? err.code) === "ER_DUP_ENTRY")
        throw new TRPCError({ code: "CONFLICT" });
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    }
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
      const [r] = await db
        .update(table)
        .set({
          status: input.status,
          ...(input.status === "cancelled" ? { activeSlot: null } : {}),
        })
        .where(and(eq(table.id, input.id), ne(table.status, "cancelled")));
      if (!r.affectedRows) throw new TRPCError({ code: "CONFLICT" });
      return { success: true };
    }),
});
