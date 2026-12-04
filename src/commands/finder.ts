import { readCardNamesByName } from "../lib/db/queries/cards";
import { readSetsByNameOrCode } from "../lib/db/queries/sets";

export async function handlerFind(cmdName: string, ...args: string[]) {
  if (args.length < 2) {
    console.log("Provide find topic and filter.");
    return;
  }

  const [topic, filter] = args.slice(0, 2);

  if (topic === "sets") {
    const sets = await readSetsByNameOrCode(filter);
    if (sets.length === 0) {
      console.log("No sets found.");
      return;
    }

    for (const mtgSet of sets) {
      console.log(`${mtgSet.name} (${mtgSet.code})`);
    }
  } else if (topic === "cards") {
    const cardNames = await readCardNamesByName(filter);
    if (cardNames.length === 0) {
      console.log("No cards found.");
      return;
    }

    for (const cardName of cardNames) {
      console.log(`${cardName.name}`);
    }
  } else {
    console.log(`Unknown find topic: ${topic}`);
  }
}
