import { XMLParser } from "fast-xml-parser";
import { MTGSetInput } from "../lib/db/schema";
import { createSet } from "../lib/db/queries/sets";



type SetsResponse  = {
    data: MTGSetInput[]
}

type TopicResponses = {
    sets: SetsResponse;
    // cards: CardsResponse;
};

type Topic = keyof TopicResponses;

const TOPIC_META : Record<Topic, { url: string }> = {
    sets: { url: "https://api.scryfall.com/sets" },
};

export async function handlerScrape(cmdName: string, ...args: string[]) {

    if (args.length === 0) {
        console.log("Provide scrape topic.");
        return;
    }

    const topic = args[0] as Topic;

    if (!TOPIC_META[topic]) {
        console.log(`Unknown scrape topic: ${topic}`);
        return;
    }

    const response = await fetch(TOPIC_META[topic].url, {
        headers: {
            'User-Agent': 'magic-archive'
        }
    });

    const text = await response.text();
    const topicResponses = JSON.parse(text) as TopicResponses[typeof topic];

    let newSets = 0;
    for (let mtgSet of topicResponses.data) {
        const created = await createSet(mtgSet);
        if (created) {
            newSets++;
        }
    }
    console.log(`Imported ${newSets} new sets.`);
}