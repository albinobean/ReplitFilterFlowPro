import { useState, useEffect } from "react";
import { Plus, Filter } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AccountSwitcher from "@/components/AccountSwitcher";
import ImportExportButtons from "@/components/ImportExportButtons";
import RuleListItem from "@/components/RuleListItem";
import RuleBuilder from "@/components/RuleBuilder";
import ThemeToggle from "@/components/ThemeToggle";
import { Condition } from "@/components/ConditionCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { buildGmailQuery } from "@/lib/queryBuilder";
import type { RuleWithDetails } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();
  const [currentAccountId, setCurrentAccountId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showRuleBuilder, setShowRuleBuilder] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleName, setRuleName] = useState("");
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [combinator, setCombinator] = useState<"AND" | "OR">("AND");
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  const { data: accounts = [] } = useQuery({
    queryKey: ["/api/accounts"],
    queryFn: () => api.accounts.list(),
  });

  const { data: labels = [] } = useQuery({
    queryKey: ["/api/gmail/labels"],
    queryFn: () => api.gmail.labels(),
  });

  const { data: rules = [], isLoading: rulesLoading } = useQuery({
    queryKey: ["/api/rules", currentAccountId],
    queryFn: () => api.rules.list(currentAccountId!),
    enabled: !!currentAccountId,
  });

  useEffect(() => {
    if (accounts.length > 0 && !currentAccountId) {
      setCurrentAccountId(accounts[0].id);
    }
  }, [accounts, currentAccountId]);

  const createRuleMutation = useMutation({
    mutationFn: (data: any) => api.rules.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rules", currentAccountId] });
      toast({ title: "Rule created successfully" });
      setShowRuleBuilder(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to create rule", variant: "destructive" });
    },
  });

  const updateRuleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.rules.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rules", currentAccountId] });
      toast({ title: "Rule updated successfully" });
      setShowRuleBuilder(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to update rule", variant: "destructive" });
    },
  });

  const deleteRuleMutation = useMutation({
    mutationFn: (id: string) => api.rules.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rules", currentAccountId] });
      toast({ title: "Rule deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete rule", variant: "destructive" });
    },
  });

  const importMutation = useMutation({
    mutationFn: ({ accountId, xmlContent }: { accountId: string; xmlContent: string }) =>
      api.rules.import(accountId, xmlContent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rules", currentAccountId] });
      toast({ title: "Rules imported successfully" });
    },
    onError: () => {
      toast({ title: "Failed to import rules", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setRuleName("");
    setConditions([]);
    setCombinator("AND");
    setSelectedLabels([]);
    setQuery("");
    setEditingRuleId(null);
  };

  const handleCreateRule = () => {
    resetForm();
    setShowRuleBuilder(true);
  };

  const handleEditRule = (rule: RuleWithDetails) => {
    setEditingRuleId(rule.id);
    setRuleName(rule.name);
    setCombinator(rule.combinator as "AND" | "OR");
    
    const formattedConditions = rule.conditions.map((c) => ({
      id: c.id,
      type: c.type as any,
      value: c.value,
    }));
    setConditions(formattedConditions);

    const labelActions = rule.actions.filter((a) => a.type === "label");
    setSelectedLabels(labelActions.map((a) => a.value as string));

    const conditionsForQuery = rule.conditions.map(c => ({
      ...c,
      value: c.value as any
    }));
    setQuery(buildGmailQuery(conditionsForQuery, rule.combinator as "AND" | "OR"));
    
    setShowRuleBuilder(true);
  };

  const handleSaveRule = () => {
    if (!currentAccountId) return;

    const ruleData = {
      rule: {
        accountId: currentAccountId,
        name: ruleName,
        parentId: null,
        position: 0,
        combinator,
        isActive: true,
      },
      conditions: conditions.map((c, index) => ({
        type: c.type,
        value: c.value,
        position: index,
      })),
      actions: selectedLabels.map((labelId) => ({
        type: "label",
        value: labelId,
      })),
    };

    if (editingRuleId) {
      updateRuleMutation.mutate({ id: editingRuleId, data: ruleData });
    } else {
      createRuleMutation.mutate(ruleData);
    }
  };

  const handleImport = (file: File) => {
    if (!currentAccountId) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const xmlContent = e.target?.result as string;
      importMutation.mutate({ accountId: currentAccountId, xmlContent });
    };
    reader.readAsText(file);
  };

  const handleExport = async () => {
    if (!currentAccountId) return;

    try {
      const xmlContent = await api.rules.export(currentAccountId);
      const blob = new Blob([xmlContent], { type: "application/xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gmail-filters.xml";
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: "Rules exported successfully" });
    } catch (error) {
      toast({ title: "Failed to export rules", variant: "destructive" });
    }
  };

  const availableLabels = labels.map((label) => ({
    id: label.id || label.name,
    name: label.name,
    color: label.color?.backgroundColor || "#4285f4",
  }));

  const filteredRules = rules.filter((rule) =>
    rule.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (accounts.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4 p-6">
          <Filter className="h-12 w-12 text-muted-foreground mx-auto" />
          <h2 className="text-2xl font-semibold">No Gmail Accounts Connected</h2>
          <p className="text-muted-foreground">Connect a Gmail account to start managing filters</p>
          <Button onClick={() => toast({ title: "Account connection not yet implemented" })}>
            Connect Account
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Filter className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-semibold">Gmail Filter Manager</h1>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6 max-w-6xl">
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1 max-w-md">
              <AccountSwitcher
                accounts={accounts.map((a) => ({ id: a.id, email: a.email }))}
                currentAccountId={currentAccountId || ""}
                onAccountChange={setCurrentAccountId}
                onAddAccount={() => toast({ title: "Add account not yet implemented" })}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <ImportExportButtons onImport={handleImport} onExport={handleExport} />
              <Button onClick={handleCreateRule} data-testid="button-create-rule">
                <Plus className="mr-2 h-4 w-4" />
                Create Rule
              </Button>
            </div>
          </div>

          <div>
            <Input
              type="search"
              placeholder="Search rules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-md"
              data-testid="input-search-rules"
            />
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-medium">
              Filter Rules ({filteredRules.length})
            </h2>
            {rulesLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading rules...</div>
            ) : filteredRules.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No rules found. Create your first rule to get started.
              </div>
            ) : (
              filteredRules.map((rule) => {
                const labelNames = rule.actions
                  .filter((a) => a.type === "label")
                  .map((a) => {
                    const label = availableLabels.find((l) => l.id === a.value);
                    return label?.name || a.value;
                  }) as string[];

                const conditionsForQuery = rule.conditions.map(c => ({
                  ...c,
                  value: c.value as any
                }));
                const ruleQuery = buildGmailQuery(conditionsForQuery, rule.combinator as "AND" | "OR");

                return (
                  <RuleListItem
                    key={rule.id}
                    ruleName={rule.name}
                    matchCount={0}
                    labels={labelNames}
                    messages={[]}
                    onOpenInGmail={() =>
                      window.open(`https://mail.google.com/mail/u/0/#search/${encodeURIComponent(ruleQuery)}`, "_blank")
                    }
                    onEdit={() => handleEditRule(rule)}
                    onDelete={() => deleteRuleMutation.mutate(rule.id)}
                    onDuplicate={() => toast({ title: "Duplicate not yet implemented" })}
                  />
                );
              })
            )}
          </div>
        </div>
      </main>

      <Dialog open={showRuleBuilder} onOpenChange={(open) => {
        setShowRuleBuilder(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingRuleId ? "Edit Rule" : "Create New Rule"}</DialogTitle>
          </DialogHeader>
          <RuleBuilder
            ruleName={ruleName}
            onRuleNameChange={setRuleName}
            conditions={conditions}
            onConditionsChange={setConditions}
            combinator={combinator}
            onCombinatorChange={setCombinator}
            selectedLabels={selectedLabels}
            onLabelsChange={setSelectedLabels}
            availableLabels={availableLabels}
            query={query}
            onQueryChange={setQuery}
          />
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowRuleBuilder(false);
                resetForm();
              }}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveRule}
              disabled={!ruleName || createRuleMutation.isPending || updateRuleMutation.isPending}
              data-testid="button-save-rule"
            >
              {createRuleMutation.isPending || updateRuleMutation.isPending ? "Saving..." : "Save Rule"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
