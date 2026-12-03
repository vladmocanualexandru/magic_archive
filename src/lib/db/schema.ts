import { InferSelectModel } from "drizzle-orm";
import { pgTable, timestamp, uuid, text, unique } from "drizzle-orm/pg-core";

export const sets = pgTable("sets", {
  id: text("id").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  // updatedAt: timestamp("updated_at")
  //   .notNull()
  //   .defaultNow()
  //   .$onUpdate(() => new Date()),
  name: text("name").notNull().unique(),
  code: text("code").notNull().unique(),
  set_type: text("set_type").notNull(),
});

export type MTGSet = InferSelectModel<typeof sets>;
export type MTGSetInput = Omit<MTGSet, "createdAt" | "updatedAt">;

export const cards = pgTable("cards", {
  id: text("id").notNull().unique(),
  name: text("name").notNull(),
  type_line: text("type_line").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type MTGCard = InferSelectModel<typeof cards>;
export type MTGCardInput = Omit<MTGCard, "createdAt">;
