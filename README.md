# Magic Archive

A command-line tool that scrapes Magic: The Gathering set and card data from the [Scryfall API](https://scryfall.com/docs/api) and stores it in a local PostgreSQL database.

> **AI usage note:** AI was used only as a search engine, as a quick inline refactoring tool and to maintain this `README.md` file.

## Tech stack

- [Node.js](https://nodejs.org/) (version pinned in `.nvmrc`) + TypeScript, run with [`tsx`](https://github.com/privatenumber/tsx)
- [PostgreSQL](https://www.postgresql.org/) via [`postgres`](https://github.com/porsager/postgres)
- [Drizzle ORM](https://orm.drizzle.team/) and Drizzle Kit for the schema and migrations

## Prerequisites

- Node.js (`nvm use` picks up the version from `.nvmrc`)
- A running PostgreSQL instance with an empty database for the archive

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a config file at `~/.magic_archive.json` with your database connection string:

   ```json
   {
     "dbUrl": "postgres://user:password@localhost:5432/magic_archive"
   }
   ```

3. Generate and apply the database migrations:

   ```sh
   npm run generate
   npm run migrate
   ```

   The generated SQL files and their metadata in `src/lib/db/` are git-ignored, so you need to generate them locally.

## Usage

Run commands with `npm start -- <command> [args...]`.

### `scrape sets`

Fetches every set from `https://api.scryfall.com/sets` and upserts it into the `sets` table.

```sh
npm start -- scrape sets
```

### `scrape cards <bulkDataUrl>`

Streams a gzipped, newline-delimited JSON bulk data file from Scryfall and upserts the cards into the `cards` table in batches of 500. You can find the bulk data download URLs at <https://scryfall.com/docs/api/bulk-data>.

```sh
npm start -- scrape cards <bulkDataUrl>
```

Each card references its set through a foreign key, so run `scrape sets` first.

### `browseSets`

Lists every set stored in the database.

```sh
npm start -- browseSets
```

## Database schema

| Table   | Columns                                                                                          |
| ------- | ------------------------------------------------------------------------------------------------ |
| `sets`  | `id`, `name`, `code`, `set_type`, `created_at`, `updated_at`                                     |
| `cards` | `id`, `oracle_id`, `set_id` → `sets.id`, `name`, `type_line`, `collector_number`, `created_at`, `updated_at` |

The schema is defined in `src/lib/db/schema.ts`. After you change it, run `npm run generate` and `npm run migrate` again.

## Project structure

```
src/
├── index.ts            # Entry point; registers the commands and dispatches them
├── commandRegistry.ts  # Simple command registry
├── config.ts           # Reads ~/.magic_archive.json
├── commands/
│   ├── scraper.ts      # The `scrape` command (sets, cards)
│   └── sets.ts         # The `browseSets` command
└── lib/db/
    ├── index.ts        # Drizzle client
    ├── schema.ts       # Table definitions
    └── queries/        # Query and upsert helpers
```

## Formatting

```sh
./prettier.sh
```
