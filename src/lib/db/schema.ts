import { InferSelectModel } from "drizzle-orm";
import {
  pgTable,
  timestamp,
  text,
  foreignKey,
  integer,
} from "drizzle-orm/pg-core";

export const sets = pgTable("sets", {
  id: text("id").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  name: text("name").notNull().unique(),
  code: text("code").notNull().unique(),
  set_type: text("set_type").notNull(),
});

export type MTGSet = InferSelectModel<typeof sets>;
export type MTGSetInput = Omit<MTGSet, "createdAt" | "updatedAt">;

export const cards = pgTable(
  "cards",
  {
    id: text("id").notNull().unique(),
    oracle_id: text("oracle_id").notNull(),
    set_id: text("set_id").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    name: text("name").notNull(),
    type_line: text("type_line").notNull(),
    collector_number: text("collector_number").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.set_id],
      foreignColumns: [sets.id],
    }),
  ],
);

export type MTGCard = InferSelectModel<typeof cards>;
export type MTGCardInput = Omit<MTGCard, "createdAt" | "updatedAt">;
