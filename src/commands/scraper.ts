import { MTGCardInput, MTGSetInput } from "../lib/db/schema";
import { upsertSets } from "../lib/db/queries/sets";
import fs from "fs";
import path from "path";
import { finished } from "stream/promises";
import { Readable } from "stream";
import { mkdir } from "fs/promises";
import { createGunzip } from "zlib";
import { createInterface } from "readline/promises";
import { upsertCards } from "../lib/db/queries/cards";

const SETS_URL = "https://api.scryfall.com/sets";
const BATCH_SIZE = 500;

type SetsResponse = {
  data: MTGSetInput[];
};

type CardFace = {
  oracle_id: string;
  type_line: string;
};
type CardResponse = MTGCardInput & {
  card_faces: CardFace[];
};

async function scrapeSets() {
  const response = await fetch(SETS_URL, {
    headers: {
      "User-Agent": "magic-archive",
    },
  });

  const text = await response.text();
  const topicResponses = JSON.parse(text) as SetsResponse;

  const result = await upsertSets(topicResponses.data);

  console.log(`New: ${result.inserted}, updated: ${result.updated}`);
}

async function scrapeCards(bulkDataUrl: string) {
  const response = await fetch(bulkDataUrl, {
    headers: {
      "User-Agent": "magic-archive",
    },
  });

  const stream = Readable.fromWeb(response.body as any).pipe(createGunzip());

  const lines = createInterface({
    input: stream,
    crlfDelay: Infinity,
  });

  const finalResult = { inserted: 0, updated: 0 };
  let batch: MTGCardInput[] = [];

  for await (const line of lines) {
    if (!line.trim()) continue;

    const record = JSON.parse(line) as CardResponse;

    if (!record.oracle_id) {
      record.oracle_id = record.card_faces[0].oracle_id;
    }

    if (!record.type_line) {
      record.type_line = record.card_faces[0].type_line;
    }

    batch.push(record);

    if (batch.length >= BATCH_SIZE) {
      try {
        const result = await upsertCards(batch);
        finalResult.inserted += result.inserted;
        finalResult.updated += result.updated;
        batch = [];
      } catch (error) {
        console.error(`Failed to process batch: ${batch}`);
        console.error(error);
        process.exit(1);
      }
    }
  }

  if (batch.length > 0) {
    const result = await upsertCards(batch);
    finalResult.inserted += result.inserted;
    finalResult.updated += result.updated;
  }

  console.log(`New: ${finalResult.inserted}, updated: ${finalResult.updated}`);
}

export async function handlerScrape(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    console.log("Provide scrape topic.");
    return;
  }

  const topic = args[0].toLowerCase();

  if (topic === "sets") {
    await scrapeSets();
  } else if (topic === "cards") {
    if (args.length < 2) {
      console.log(
        "Provide card bulk data url (from https://scryfall.com/docs/api/bulk-data).",
      );
      return;
    }

    await scrapeCards(args[1]);
  } else {
    console.log(`Unknown scrape topic: ${topic}`);
    return;
  }
}
