import { pgTable, text, serial, integer, numeric, jsonb, varchar, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoriesTable = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  icon: varchar("icon", { length: 100 }),
});

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  originalPrice: numeric("original_price", { precision: 10, scale: 2 }),
  discount: integer("discount").default(0),
  rating: numeric("rating", { precision: 3, scale: 1 }).default("4.0"),
  reviewCount: integer("review_count").default(0),
  images: jsonb("images").notNull().$type<string[]>(),
  categoryId: integer("category_id").references(() => categoriesTable.id),
  brand: varchar("brand", { length: 100 }),
  stock: integer("stock").notNull().default(100),
  specifications: jsonb("specifications").$type<Record<string, string>>(),
  highlights: jsonb("highlights").$type<string[]>(),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type ProductRecord = typeof productsTable.$inferSelect;

export const insertCategorySchema = createInsertSchema(categoriesTable).omit({ id: true });
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type CategoryRecord = typeof categoriesTable.$inferSelect;
