import { getAllSets } from "../lib/db/queries/sets";

export async function handlerBrowseSets(cmdName: string, ...args: string[]) {
  const sets = await getAllSets();

  console.log("Available sets:");
  sets.forEach((set) => {
    console.log(`- ${set.name} (${set.code})`);
  });
}
