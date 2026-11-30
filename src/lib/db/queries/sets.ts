import { db } from "..";
import { MTGSet, MTGSetInput, sets } from "../schema";
import { eq, or } from "drizzle-orm";

export async function getAllSets() : Promise<MTGSet[]> {
    return await db.select().from(sets) as MTGSet[];
}

export async function getSetByNameOrCode(nameOrCode: string): Promise<MTGSet | null> {
    const [set] = await db.select().from(sets).where(or(eq(sets.name, nameOrCode), eq(sets.code, nameOrCode)));
    return set as MTGSet | null;
}

export async function createSet(input: MTGSetInput): Promise<MTGSet | null> {
    const existingSet = await getSetByNameOrCode(input.code);

    if (!existingSet) {
        const [newSet] = await db.insert(sets).values(input).returning();
        return newSet as MTGSet;
    } else {
        return null;
    }
}