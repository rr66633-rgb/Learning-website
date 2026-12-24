import {describe,it,expect} from "vitest";
import {calculateParty,previewPrices,type PartySelection} from "../shared/birthdayCatalog";
const selection:PartySelection={kids:15,theme:"alice",decor:"signature",cake:"classic",style:"classic",quantities:{}};
describe("Birthday Club quote",()=>{
 it("calculates the example in halalas",()=>{expect(calculateParty(selection)).toMatchObject({base:148500,decoration:65000,cake:28000,total:241500,deposit:72450,balance:169050});});
 it("prices quantities separately",()=>{expect(calculateParty({...selection,quantities:{meal:15,gift:3,bubble:1}}).additional).toBe(85000);});
 it("does not charge a finish for an external cake",()=>{expect(calculateParty({...selection,cake:"own",style:"custom"}).cake).toBe(0);});
 it("uses prices per theme",()=>{const prices=structuredClone(previewPrices);prices.decor.wild.signature=88000;expect(calculateParty({...selection,theme:"wild"},prices).decoration).toBe(88000);});
 it("rejects invalid counts",()=>{expect(()=>calculateParty({...selection,kids:9})).toThrow();expect(()=>calculateParty({...selection,kids:15.5})).toThrow();});
 it("rejects invalid quantities",()=>{expect(()=>calculateParty({...selection,quantities:{bubble:2}})).toThrow();expect(()=>calculateParty({...selection,quantities:{meal:-1}})).toThrow();});
});
