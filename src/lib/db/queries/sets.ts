import { db } from "..";
import { MTGSet, MTGSetInput, sets } from "../schema";
import { eq, like, or, sql } from "drizzle-orm";

export async function getAllSets(): Promise<MTGSet[]> {
  return (await db.select().from(sets)) as MTGSet[];
}

export async function readSetNamesAndCodesByNameOrCode(
  nameOrCode: string,
): Promise<{ name: string; code: string }[]> {
  return await db
    .selectDistinct({ name: sets.name, code: sets.code })
    .from(sets)
    .where(
      or(
        like(sql`lower(${sets.code})`, `%${nameOrCode.toLowerCase()}%`),
        like(sql`lower(${sets.name})`, `%${nameOrCode.toLowerCase()}%`),
      ),
    )
    .orderBy(sets.name);
}

export async function readSetByNameOrCodeOrId(
  nameOrCodeOrId: string,
): Promise<MTGSet> {
  const [result] = await db
    .select()
    .from(sets)
    .where(
      or(
        eq(sql`lower(${sets.code})`, nameOrCodeOrId.toLowerCase()),
        eq(sql`lower(${sets.name})`, nameOrCodeOrId.toLowerCase()),
        eq(sql`lower(${sets.id})`, nameOrCodeOrId.toLowerCase()),
      ),
    )
    .limit(1);
  return result;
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
