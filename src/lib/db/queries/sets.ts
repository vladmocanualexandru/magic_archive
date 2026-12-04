import { db } from "..";
import { MTGSet, MTGSetInput, sets } from "../schema";
import { eq, like, or, sql } from "drizzle-orm";

export async function getAllSets(): Promise<MTGSet[]> {
  return (await db.select().from(sets)) as MTGSet[];
}

export async function readSetsByNameOrCode(
  nameOrCode: string,
): Promise<MTGSet[]> {
  return await db
    .select()
    .from(sets)
    .where(
      or(
        eq(sql`lower(${sets.code})`, nameOrCode.toLowerCase()),
        like(sql`lower(${sets.name})`, `%${nameOrCode.toLowerCase()}%`),
      ),
    ).orderBy(sets.name);
}

type UpsertSetsResult = {
  inserted: number;
  updated: number;
};

export async function upsertSets(
  input: MTGSetInput[],
): Promise<UpsertSetsResult> {
  const result = await db
    .insert(sets)
    .values(input)
    .onConflictDoUpdate({
      target: sets.id,
      set: {
        name: sql`excluded.name`,
        code: sql`excluded.code`,
        set_type: sql`excluded.set_type`,
      },
    })
    .returning({ inserted: sql<boolean>`(xmax = 0)` });

  const inserted = result.filter((r) => r.inserted).length;
  const updated = result.length - inserted;

  return { inserted, updated };
}
