import { MTGSetInput } from "../lib/db/schema";
import { createSet } from "../lib/db/queries/sets";
import fs from "fs";
import path from "path";
import { finished } from "stream/promises";
import { Readable } from "stream";
import { mkdir } from "fs/promises";

const SETS_URL = "https://api.scryfall.com/sets";

type SetsResponse  = {
    data: MTGSetInput[]
}

export async function handlerScrape(cmdName: string, ...args: string[]) {

    if (args.length === 0) {
        console.log("Provide scrape topic.");
        return;
    }

    const topic = args[0].toLowerCase();

    if (topic === "sets") {
        const response = await fetch(SETS_URL, {
            headers: {
                'User-Agent': 'magic-archive'
            }
        });

        const text = await response.text();
        const topicResponses = JSON.parse(text) as SetsResponse;

        let newSets = 0;
        for (let mtgSet of topicResponses.data) {
            const created = await createSet(mtgSet);
            if (created) {
                newSets++;
            }
        }
        console.log(`Imported ${newSets} new sets.`);
    } else if (topic === "cards") {
        if (args.length < 2) {
            console.log("Provide card bulk data url (from https://scryfall.com/docs/api/bulk-data).");
            return;
        }

        const cardsDataUrl = args[1];

        const downloadFile = (async (url:string, fileName:string) => {
            const res = await fetch(url);
            if (!fs.existsSync("downloads")) await mkdir("downloads"); //Optional if you already have downloads directory
            const destination = path.resolve("./downloads", fileName);
            const fileStream = fs.createWriteStream(destination, { flags: 'wx' });
            await finished(Readable.fromWeb(res.body).pipe(fileStream));
        });                         

        await downloadFile(cardsDataUrl, "cards.gz")









        // const response = await fetch(cardsDataUrl, {
        //     headers: {
        //         'User-Agent': 'magic-archive'
        //     }
        // });
        
        // const writable = fs.createWriteStream('./cards_data.gz');


        // response.body?.pipeTo(writable);
        // const text = await response.text();

        // console.log(text.substring(0,10));

    }
    else {
        console.log(`Unknown scrape topic: ${topic}`);
        return;
    }    
}