import { sql, like } from "drizzle-orm";
import { db } from "..";
import { cards, MTGCard, MTGCardInput } from "../schema";

export async function readCardNamesByName(
  name: string,
): Promise<{ name: string }[]> {
  return await db
    .selectDistinct({ name: cards.name })
    .from(cards)
    .where(like(sql`lower(${cards.name})`, `%${name.toLowerCase()}%`))
    .orderBy(cards.name);
}

type UpsertCardsResult = {
  inserted: number;
  updated: number;
};

export async function upsertCards(
  input: MTGCardInput[],
): Promise<UpsertCardsResult> {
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
