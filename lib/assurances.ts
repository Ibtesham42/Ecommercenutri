import { getCodSettings, getReturnSettings, getStoreSettings } from "@/lib/queries/settings";

/** What the store actually offers a buyer, read from settings — shown next to
 *  the buy box and the cart total so first-time shoppers see the real terms
 *  (never a generic "easy returns" when returns are off, or COD when it isn't). */
export type Assurances = {
  /** null = COD not offered. */
  cod: { maxOrder: number | null; fee: number; limitedPincodes: boolean } | null;
  /** null = returns not offered. */
  returnDays: number | null;
  /** wa.me digits, or null. */
  whatsapp: string | null;
};

export async function getAssurances(): Promise<Assurances> {
  const [cod, returns, store] = await Promise.all([getCodSettings(), getReturnSettings(), getStoreSettings()]);
  const wa = store.whatsapp?.replace(/[^\d]/g, "") || null;
  return {
    cod: cod.codEnabled
      ? { maxOrder: cod.codMaxOrder, fee: cod.codFee, limitedPincodes: cod.codPincodes.length > 0 }
      : null,
    returnDays: returns.returnsEnabled ? returns.returnWindowDays : null,
    whatsapp: wa && wa.length >= 10 ? wa : null,
  };
}
