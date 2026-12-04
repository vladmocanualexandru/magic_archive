import { argv } from "process";
import { handlerBrowseSets } from "./commands/sets";
import {
  CommandsRegistry,
  registerCommand,
  runCommand,
} from "./commandRegistry";
import { handlerScrape } from "./commands/scraper";

async function main() {
  try {
    const commandsRegistry: CommandsRegistry = {};

    registerCommand(commandsRegistry, "browseSets", handlerBrowseSets);
    registerCommand(commandsRegistry, "scrape", handlerScrape);

    const args = argv.slice(2);

    if (args.length === 0) {
      console.error("No command provided.");
      process.exit(1);
    }

    await runCommand(commandsRegistry, args[0], ...args.slice(1));

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

main();
