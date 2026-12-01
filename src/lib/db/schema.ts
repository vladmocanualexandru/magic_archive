import { InferSelectModel } from "drizzle-orm";
import { pgTable, timestamp, uuid, text, unique } from "drizzle-orm/pg-core";

export const sets = pgTable("sets", {
  id: uuid("id").primaryKey().defaultRandom().notNull(),
  // createdAt: timestamp("created_at").notNull().defaultNow(),
  // updatedAt: timestamp("updated_at")
  //   .notNull()
  //   .defaultNow()
  //   .$onUpdate(() => new Date()),
  name: text("name").notNull().unique(),
  code: text("code").notNull().unique(),
});

export type MTGSet = InferSelectModel<typeof sets>;
export type MTGSetInput = Omit<InferSelectModel<typeof sets>, "id" | "createdAt" | "updatedAt">;
