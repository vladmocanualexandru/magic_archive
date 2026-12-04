import {
  readCardNamesByName,
  readCardsByNameOrId,
} from "../lib/db/queries/cards";
import {
  readSetByNameOrCodeOrId,
  readSetNamesAndCodesByNameOrCode,
} from "../lib/db/queries/sets";

export async function handlerFind(cmdName: string, ...args: string[]) {
  if (args.length < 2) {
    console.log("Provide find topic and filter.");
    return;
  }

  const [topic, filter] = args.slice(0, 2);

  if (topic === "sets") {
    const setNamesAndCodes = await readSetNamesAndCodesByNameOrCode(filter);
    if (setNamesAndCodes.length === 0) {
      console.log("No sets found.");
      return;
    }

    for (const setNameAndCode of setNamesAndCodes) {
      console.log(`${setNameAndCode.name} (${setNameAndCode.code})`);
    }
  } else if (topic === "set") {
    const mtgSet = await readSetByNameOrCodeOrId(filter);

    if (!mtgSet) {
      console.log("No set found.");
      return;
    }

    console.log(mtgSet);
  } else if (topic === "cards") {
    const cardNames = await readCardNamesByName(filter);
    if (cardNames.length === 0) {
      console.log("No cards found.");
      return;
    }

    for (const cardName of cardNames) {
      console.log(`${cardName.name}`);
    }
  } else if (topic === "card") {
    const cards = await readCardsByNameOrId(filter);

    if (cards.length === 0) {
      console.log("No cards found.");
      return;
    }

    console.log(
      `${cards[0].oracle_id} - ${cards[0].name} (${cards[0].type_line})`,
    );
    for (const card of cards) {
      console.log(`   ${card.id} ${card.set_id} (${card.collector_number})`);
    }
  } else {
    console.log(`Unknown find topic: ${topic}`);
  }
}
