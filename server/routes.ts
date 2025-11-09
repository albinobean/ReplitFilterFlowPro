import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getGmailLabels, searchMessages, countMessages } from "./gmail-client";
import { z } from "zod";
import { insertFilterRuleSchema, insertFilterConditionSchema, insertFilterActionSchema } from "@shared/schema";
import { XMLParser, XMLBuilder } from "fast-xml-parser";

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.get("/api/accounts", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("test-user");
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }
      const accounts = await storage.getGmailAccounts(user.id);
      res.json(accounts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/accounts", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("test-user");
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }
      const account = await storage.createGmailAccount({
        userId: user.id,
        email: req.body.email,
        accessToken: req.body.accessToken || null,
        refreshToken: req.body.refreshToken || null,
        expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : null,
      });
      res.json(account);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/accounts/:id", async (req, res) => {
    try {
      await storage.deleteGmailAccount(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/rules", async (req, res) => {
    try {
      const accountId = req.query.accountId as string;
      if (!accountId) {
        return res.status(400).json({ error: "accountId required" });
      }
      const rules = await storage.getRules(accountId);
      res.json(rules);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/rules/:id", async (req, res) => {
    try {
      const rule = await storage.getRule(req.params.id);
      if (!rule) {
        return res.status(404).json({ error: "Rule not found" });
      }
      res.json(rule);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/rules", async (req, res) => {
    try {
      console.log("Creating rule with data:", JSON.stringify(req.body, null, 2));
      const ruleData = insertFilterRuleSchema.parse(req.body.rule);
      const rule = await storage.createRule(ruleData);

      if (req.body.conditions) {
        for (const conditionData of req.body.conditions) {
          const validatedCondition = insertFilterConditionSchema.parse({
            ...conditionData,
            ruleId: rule.id,
          });
          await storage.createCondition(validatedCondition);
        }
      }

      if (req.body.actions) {
        for (const actionData of req.body.actions) {
          const validatedAction = insertFilterActionSchema.parse({
            ...actionData,
            ruleId: rule.id,
          });
          await storage.createAction(validatedAction);
        }
      }

      const fullRule = await storage.getRule(rule.id);
      res.json(fullRule);
    } catch (error: any) {
      console.error("Error creating rule:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/rules/:id", async (req, res) => {
    try {
      const ruleData = insertFilterRuleSchema.partial().parse(req.body.rule);
      const rule = await storage.updateRule(req.params.id, ruleData);

      if (req.body.conditions) {
        await storage.deleteConditions(req.params.id);
        for (const conditionData of req.body.conditions) {
          const validatedCondition = insertFilterConditionSchema.parse({
            ...conditionData,
            ruleId: req.params.id,
          });
          await storage.createCondition(validatedCondition);
        }
      }

      if (req.body.actions) {
        await storage.deleteActions(req.params.id);
        for (const actionData of req.body.actions) {
          const validatedAction = insertFilterActionSchema.parse({
            ...actionData,
            ruleId: req.params.id,
          });
          await storage.createAction(validatedAction);
        }
      }

      const fullRule = await storage.getRule(req.params.id);
      res.json(fullRule);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/rules/:id", async (req, res) => {
    try {
      await storage.deleteRule(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/gmail/labels", async (req, res) => {
    try {
      const labels = await getGmailLabels();
      res.json(labels);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/gmail/search", async (req, res) => {
    try {
      const { query, maxResults = 5 } = req.body;
      const messages = await searchMessages(query, maxResults);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/gmail/count", async (req, res) => {
    try {
      const { query } = req.body;
      const count = await countMessages(query);
      res.json({ count });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/rules/import", async (req, res) => {
    try {
      const { xmlContent, accountId } = req.body;
      const parser = new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: "@_",
      });

      const result = parser.parse(xmlContent);
      const filters = result.feed?.entry || [];
      const filterArray = Array.isArray(filters) ? filters : [filters];

      const importedRules = [];

      for (const filter of filterArray) {
        const properties = Array.isArray(filter["apps:property"]) 
          ? filter["apps:property"] 
          : [filter["apps:property"]];

        const criteriaProps = properties.filter((p: any) => p["@_name"]?.startsWith("criteria."));
        const actionProps = properties.filter((p: any) => !p["@_name"]?.startsWith("criteria."));

        const conditions = criteriaProps.map((prop: any, index: number) => ({
          type: prop["@_name"].replace("criteria.", ""),
          value: prop["@_value"],
          position: index,
        }));

        const actions = actionProps.map((prop: any) => ({
          type: prop["@_name"],
          value: prop["@_value"],
        }));

        const rule = await storage.createRule({
          accountId,
          name: filter.title || "Imported Filter",
          combinator: "AND",
          position: 0,
          parentId: null,
          isActive: true,
        });

        for (const condition of conditions) {
          await storage.createCondition({
            ruleId: rule.id,
            ...condition,
          });
        }

        for (const action of actions) {
          await storage.createAction({
            ruleId: rule.id,
            ...action,
          });
        }

        importedRules.push(rule);
      }

      res.json({ imported: importedRules.length, rules: importedRules });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/rules/export", async (req, res) => {
    try {
      const { accountId } = req.body;
      const rules = await storage.getRules(accountId);

      const entries = rules.map((rule) => {
        const properties = [
          ...rule.conditions.map((c) => ({
            "@_name": `criteria.${c.type}`,
            "@_value": typeof c.value === "string" ? c.value : JSON.stringify(c.value),
          })),
          ...rule.actions.map((a) => ({
            "@_name": a.type,
            "@_value": typeof a.value === "string" ? a.value : JSON.stringify(a.value),
          })),
        ];

        return {
          title: rule.name,
          "apps:property": properties,
        };
      });

      const xmlObject = {
        "?xml": { "@_version": "1.0", "@_encoding": "UTF-8" },
        feed: {
          "@_xmlns": "http://www.w3.org/2005/Atom",
          "@_xmlns:apps": "http://schemas.google.com/apps/2006",
          title: "Mail Filters",
          entry: entries,
        },
      };

      const builder = new XMLBuilder({
        ignoreAttributes: false,
        attributeNamePrefix: "@_",
        format: true,
      });

      const xmlContent = builder.build(xmlObject);
      res.type("application/xml").send(xmlContent);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
