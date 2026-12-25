import { describe, it, expect } from "vitest";
import {
  calculateParty,
  previewPrices,
  type PartySelection,
} from "../shared/birthdayCatalog";
const selection: PartySelection = {
  date: "2030-01-06",
  kids: 15,
  theme: "alice",
  decor: "signature",
  cake: "classic",
  style: "classic",
  quantities: {},
};
describe("Birthday Club quote", () => {
  it("calculates the example in halalas", () => {
    expect(calculateParty(selection)).toMatchObject({
      base: 97500,
      decoration: 65000,
      cake: 28000,
      total: 190500,
      deposit: 57150,
      balance: 133350,
    });
  });
  it("prices quantities separately", () => {
    expect(
      calculateParty({
        ...selection,
        quantities: { meal: 15, gift: 3, bubble: 1 },
      }).additional
    ).toBe(62500);
  });
  it("does not charge a finish for an external cake", () => {
    expect(
      calculateParty({ ...selection, cake: "own", style: "custom" }).cake
    ).toBe(0);
  });
  it("uses prices per theme", () => {
    const prices = structuredClone(previewPrices);
    prices.decor.wild.signature = 88000;
    expect(
      calculateParty({ ...selection, theme: "wild" }, prices).decoration
    ).toBe(88000);
  });
  it("rejects invalid counts", () => {
    expect(() => calculateParty({ ...selection, kids: 9 })).toThrow();
    expect(() => calculateParty({ ...selection, kids: 15.5 })).toThrow();
  });
  it("rejects invalid quantities", () => {
    expect(() =>
      calculateParty({ ...selection, quantities: { bubble: 2 } })
    ).toThrow();
    expect(() =>
      calculateParty({ ...selection, quantities: { meal: -1 } })
    ).toThrow();
  });
});

import { todayInSaudi } from "../shared/birthdayCatalog";
import { submitPreviewBooking } from "./birthdayPreview";

it("switches calendar dates at Saudi midnight", () => {
  expect(todayInSaudi(new Date("2030-01-10T20:59:59Z"))).toBe("2030-01-10");
  expect(todayInSaudi(new Date("2030-01-10T21:00:00Z"))).toBe("2030-01-11");
  for (let day = 6; day <= 12; day++) {
    expect(
      calculateParty({
        ...selection,
        date: "2030-01-" + String(day).padStart(2, "0"),
      }).rate
    ).toBe(day >= 11 ? 7500 : 6500);
  }
});
it("validates every theme, decoration, cake, finish, guest count, day rate and group meal choice", () => {
  const decor = { none: 0, petit: 350, signature: 650, grand: 1100 };
  const cakes = {
    own: 0,
    petite: 180,
    classic: 280,
    celebration: 420,
    grand: 580,
  };
  const styles = { classic: 0, themed: 60, custom: 120 };
  const keys = <T extends object>(obj: T) => Object.keys(obj) as (keyof T)[];
  for (const theme of ["alice", "wild", "stars", "garden"] as const)
    for (const d of keys(decor))
      for (const cake of keys(cakes))
        for (const style of keys(styles))
          for (let kids = 15; kids <= 40; kids++)
            for (const meal of [0, kids])
              for (const [date, rate] of [
                ["2030-01-10", 65],
                ["2030-01-11", 75],
              ] as const) {
                const input = {
                  theme,
                  decor: d,
                  cake,
                  style,
                  kids,
                  date,
                  quantities: { meal },
                };
                const q = calculateParty(input);
                const total =
                  100 *
                  (rate * kids +
                    20 * meal +
                    decor[d] +
                    cakes[cake] +
                    (cake === "own" ? 0 : styles[style]));
                if (
                  q.total !== total ||
                  q.deposit !== (total * 3) / 10 ||
                  q.balance !== (total * 7) / 10
                )
                  throw Error(JSON.stringify({ input, q, total }));
              }
});
it("keeps the remaining extras at their launch values", () => {
  expect(previewPrices.extras).toEqual({
    meal: 2000,
    coffee: 30000,
    cupcake: 1500,
    cookie: 1200,
    gift: 2500,
    bag: 1200,
    crown: 1500,
    tableware: 1800,
    invite: 5000,
    bubble: 25000,
    face: 15000,
    art: 2500,
    photo: 25000,
    video: 35000,
    character: 35000,
    time: 25000,
  });
});
it("recalculates preview submissions and rejects invalid requests", () => {
  const request = {
    ...selection,
    date: "2099-01-05",
    decor: "none",
    cake: "own",
    slot: "10:00–12:00",
    flavor: "vanilla",
  };
  expect(submitPreviewBooking(request)).toMatchObject({
    preview: true,
    quote: { total: 97500, deposit: 29250, balance: 68250 },
  });
  for (const patch of [
    { date: "" },
    { date: "2099-02-29" },
    { date: "2020-01-01" },
    { slot: "" },
    { kids: 14 },
    { kids: 41 },
    { total: 0 },
    { quantities: { meal: 16 } },
    { quantities: { unknown: 1 } },
  ])
    expect(() => submitPreviewBooking({ ...request, ...patch })).toThrow();
});
