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
      apiRequest("/api/accounts", {
        method: "POST",
        body: JSON.stringify({ email }),
      }),
    delete: (id: string) =>
      apiRequest(`/api/accounts/${id}`, {
        method: "DELETE",
      }),
  },

  rules: {
    list: (accountId: string) =>
      fetch(`/api/rules?accountId=${accountId}`).then((r) => r.json()) as Promise<RuleWithDetails[]>,
    get: (id: string) =>
      fetch(`/api/rules/${id}`).then((r) => r.json()) as Promise<RuleWithDetails>,
    create: (data: CreateRuleRequest) =>
      apiRequest("/api/rules", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: CreateRuleRequest) =>
      apiRequest(`/api/rules/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiRequest(`/api/rules/${id}`, {
        method: "DELETE",
      }),
    import: (accountId: string, xmlContent: string) =>
      apiRequest("/api/rules/import", {
        method: "POST",
        body: JSON.stringify({ accountId, xmlContent }),
      }),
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
      apiRequest("/api/gmail/search", {
        method: "POST",
        body: JSON.stringify({ query, maxResults }),
      }),
    count: (query: string) =>
      apiRequest("/api/gmail/count", {
        method: "POST",
        body: JSON.stringify({ query }),
      }).then((r) => r.count),
  },
};
