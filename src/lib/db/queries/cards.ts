import { sql } from "drizzle-orm";
import { db } from "..";
import { cards, MTGCardInput } from "../schema";

type CreateCardsResult = {
  inserted: number;
  updated: number;
};

export async function upsertCards(
  input: MTGCardInput[],
): Promise<CreateCardsResult> {
  const result = await db
    .insert(cards)
    .values(input)
    .onConflictDoUpdate({
      target: cards.id,
      set: {
        name: sql`excluded.name`,
        type_line: sql`excluded.type_line`,
      },
    })
    .returning({ inserted: sql<boolean>`(xmax = 0)` });

  const inserted = result.filter((r) => r.inserted).length;
  const updated = result.length - inserted;

  return { inserted, updated };
}
