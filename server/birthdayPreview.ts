import { z } from "zod";
import {
  birthdayThemes,
  birthdayDecorSizes,
  cakeSizes,
  cakeStyles,
  partySlots,
  flavors,
  calculateParty,
  todayInSaudi,
} from "../shared/birthdayCatalog";

const requestSchema = z
  .object({
    date: z
      .string()
      .date()
      .refine(day => day >= todayInSaudi()),
    slot: z.enum(partySlots),
    flavor: z.enum(Object.keys(flavors)),
    kids: z.number().int(),
    theme: z.enum(birthdayThemes.map(x => x.id)),
    decor: z.enum(["none" as const, ...birthdayDecorSizes.map(x => x.id)]),
    cake: z.enum(cakeSizes.map(x => x.id)),
    style: z.enum(cakeStyles.map(x => x.id)),
    quantities: z.record(z.string(), z.number().int()),
  })
  .strict();

// Exercise submission without creating a reservation or touching the production database.
export function submitPreviewBooking(body: unknown) {
  const selection = requestSchema.parse(body);
  return { preview: true, quote: calculateParty(selection) };
}
