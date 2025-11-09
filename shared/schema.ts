import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const gmailAccounts = pgTable("gmail_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const filterRules = pgTable("filter_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: varchar("account_id").notNull().references(() => gmailAccounts.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  parentId: varchar("parent_id"),
  position: integer("position").notNull().default(0),
  combinator: text("combinator").notNull().default("AND"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const filterConditions = pgTable("filter_conditions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ruleId: varchar("rule_id").notNull().references(() => filterRules.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  value: jsonb("value").notNull(),
  position: integer("position").notNull().default(0),
});

export const filterActions = pgTable("filter_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ruleId: varchar("rule_id").notNull().references(() => filterRules.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  value: jsonb("value").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGmailAccountSchema = createInsertSchema(gmailAccounts).omit({
  id: true,
  createdAt: true,
});

export const insertFilterRuleSchema = createInsertSchema(filterRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFilterConditionSchema = createInsertSchema(filterConditions).omit({
  id: true,
});

export const insertFilterActionSchema = createInsertSchema(filterActions).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertGmailAccount = z.infer<typeof insertGmailAccountSchema>;
export type GmailAccount = typeof gmailAccounts.$inferSelect;

export type InsertFilterRule = z.infer<typeof insertFilterRuleSchema>;
export type FilterRule = typeof filterRules.$inferSelect;

export type InsertFilterCondition = z.infer<typeof insertFilterConditionSchema>;
export type FilterCondition = typeof filterConditions.$inferSelect;

export type InsertFilterAction = z.infer<typeof insertFilterActionSchema>;
export type FilterAction = typeof filterActions.$inferSelect;

export type RuleWithDetails = FilterRule & {
  conditions: FilterCondition[];
  actions: FilterAction[];
  children?: RuleWithDetails[];
};
