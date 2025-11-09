import { db } from "../db";
import { 
  users, gmailAccounts, filterRules, filterConditions, filterActions,
  type User, type InsertUser,
  type GmailAccount, type InsertGmailAccount,
  type FilterRule, type InsertFilterRule,
  type FilterCondition, type InsertFilterCondition,
  type FilterAction, type InsertFilterAction,
  type RuleWithDetails
} from "@shared/schema";
import { eq, and, isNull, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getGmailAccounts(userId: string): Promise<GmailAccount[]>;
  getGmailAccount(id: string): Promise<GmailAccount | undefined>;
  createGmailAccount(account: InsertGmailAccount): Promise<GmailAccount>;
  deleteGmailAccount(id: string): Promise<void>;
  
  getRules(accountId: string): Promise<RuleWithDetails[]>;
  getRule(id: string): Promise<RuleWithDetails | undefined>;
  createRule(rule: InsertFilterRule): Promise<FilterRule>;
  updateRule(id: string, updates: Partial<InsertFilterRule>): Promise<FilterRule>;
  deleteRule(id: string): Promise<void>;
  
  createCondition(condition: InsertFilterCondition): Promise<FilterCondition>;
  createAction(action: InsertFilterAction): Promise<FilterAction>;
  deleteConditions(ruleId: string): Promise<void>;
  deleteActions(ruleId: string): Promise<void>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getGmailAccounts(userId: string): Promise<GmailAccount[]> {
    return db.select().from(gmailAccounts).where(eq(gmailAccounts.userId, userId));
  }

  async getGmailAccount(id: string): Promise<GmailAccount | undefined> {
    const result = await db.select().from(gmailAccounts).where(eq(gmailAccounts.id, id)).limit(1);
    return result[0];
  }

  async createGmailAccount(account: InsertGmailAccount): Promise<GmailAccount> {
    const result = await db.insert(gmailAccounts).values(account).returning();
    return result[0];
  }

  async deleteGmailAccount(id: string): Promise<void> {
    await db.delete(gmailAccounts).where(eq(gmailAccounts.id, id));
  }

  async getRules(accountId: string): Promise<RuleWithDetails[]> {
    const rulesData = await db
      .select()
      .from(filterRules)
      .where(eq(filterRules.accountId, accountId))
      .orderBy(filterRules.position);

    const rulesWithDetails = await Promise.all(
      rulesData.map(async (rule) => {
        const conditions = await db
          .select()
          .from(filterConditions)
          .where(eq(filterConditions.ruleId, rule.id))
          .orderBy(filterConditions.position);

        const actions = await db
          .select()
          .from(filterActions)
          .where(eq(filterActions.ruleId, rule.id));

        return {
          ...rule,
          conditions,
          actions,
        };
      })
    );

    const rulesMap = new Map<string, RuleWithDetails>();
    const topLevelRules: RuleWithDetails[] = [];

    rulesWithDetails.forEach((rule) => {
      rulesMap.set(rule.id, { ...rule, children: [] });
    });

    rulesWithDetails.forEach((rule) => {
      if (rule.parentId) {
        const parent = rulesMap.get(rule.parentId);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(rulesMap.get(rule.id)!);
        }
      } else {
        topLevelRules.push(rulesMap.get(rule.id)!);
      }
    });

    return topLevelRules;
  }

  async getRule(id: string): Promise<RuleWithDetails | undefined> {
    const ruleData = await db.select().from(filterRules).where(eq(filterRules.id, id)).limit(1);
    if (!ruleData[0]) return undefined;

    const conditions = await db
      .select()
      .from(filterConditions)
      .where(eq(filterConditions.ruleId, id))
      .orderBy(filterConditions.position);

    const actions = await db
      .select()
      .from(filterActions)
      .where(eq(filterActions.ruleId, id));

    return {
      ...ruleData[0],
      conditions,
      actions,
    };
  }

  async createRule(rule: InsertFilterRule): Promise<FilterRule> {
    const result = await db.insert(filterRules).values(rule).returning();
    return result[0];
  }

  async updateRule(id: string, updates: Partial<InsertFilterRule>): Promise<FilterRule> {
    const result = await db
      .update(filterRules)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(filterRules.id, id))
      .returning();
    return result[0];
  }

  async deleteRule(id: string): Promise<void> {
    await db.delete(filterRules).where(eq(filterRules.id, id));
  }

  async createCondition(condition: InsertFilterCondition): Promise<FilterCondition> {
    const result = await db.insert(filterConditions).values(condition).returning();
    return result[0];
  }

  async createAction(action: InsertFilterAction): Promise<FilterAction> {
    const result = await db.insert(filterActions).values(action).returning();
    return result[0];
  }

  async deleteConditions(ruleId: string): Promise<void> {
    await db.delete(filterConditions).where(eq(filterConditions.ruleId, ruleId));
  }

  async deleteActions(ruleId: string): Promise<void> {
    await db.delete(filterActions).where(eq(filterActions.ruleId, ruleId));
  }
}

export const storage = new DbStorage();
