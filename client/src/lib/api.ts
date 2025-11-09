import { apiRequest } from "./queryClient";
import type { GmailAccount, RuleWithDetails, FilterCondition, FilterAction } from "@shared/schema";

export interface CreateRuleRequest {
  rule: {
    accountId: string;
    name: string;
    parentId: string | null;
    position: number;
    combinator: string;
    isActive: boolean;
  };
  conditions: Array<{
    type: string;
    value: any;
    position: number;
  }>;
  actions: Array<{
    type: string;
    value: any;
  }>;
}

export const api = {
  accounts: {
    list: () => fetch("/api/accounts").then((r) => r.json()) as Promise<GmailAccount[]>,
    create: (email: string) =>
      apiRequest("POST", "/api/accounts", { email }),
    delete: (id: string) =>
      apiRequest("DELETE", `/api/accounts/${id}`),
  },

  rules: {
    list: (accountId: string) =>
      fetch(`/api/rules?accountId=${accountId}`).then((r) => r.json()) as Promise<RuleWithDetails[]>,
    get: (id: string) =>
      fetch(`/api/rules/${id}`).then((r) => r.json()) as Promise<RuleWithDetails>,
    create: (data: CreateRuleRequest) =>
      apiRequest("POST", "/api/rules", data),
    update: (id: string, data: CreateRuleRequest) =>
      apiRequest("PUT", `/api/rules/${id}`, data),
    delete: (id: string) =>
      apiRequest("DELETE", `/api/rules/${id}`),
    import: (accountId: string, xmlContent: string) =>
      apiRequest("POST", "/api/rules/import", { accountId, xmlContent }),
    export: (accountId: string) =>
      fetch("/api/rules/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId }),
      }).then((r) => r.text()),
  },

  gmail: {
    labels: () =>
      fetch("/api/gmail/labels").then((r) => r.json()) as Promise<Array<{ id: string; name: string; color?: { backgroundColor?: string } }>>,
    search: (query: string, maxResults = 5) =>
      apiRequest("POST", "/api/gmail/search", { query, maxResults }),
    count: (query: string) =>
      apiRequest("POST", "/api/gmail/count", { query }).then((r: any) => r.count),
  },
};
