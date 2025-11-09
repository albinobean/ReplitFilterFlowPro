import { useState } from "react";
import { Plus, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AccountSwitcher from "@/components/AccountSwitcher";
import ImportExportButtons from "@/components/ImportExportButtons";
import RuleListItem from "@/components/RuleListItem";
import RuleBuilder from "@/components/RuleBuilder";
import ThemeToggle from "@/components/ThemeToggle";
import { Condition } from "@/components/ConditionCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const mockAccounts = [
  { id: "1", email: "john.doe@gmail.com" },
  { id: "2", email: "work@company.com" },
];

const mockLabels = [
  { id: "1", name: "Work", color: "#4285f4" },
  { id: "2", name: "Personal", color: "#ea4335" },
  { id: "3", name: "Important", color: "#fbbc04" },
  { id: "4", name: "Archive", color: "#34a853" },
];

const mockMessages = [
  {
    id: "1",
    from: "newsletter@company.com",
    subject: "Weekly Newsletter - December 2024",
    snippet: "Check out our latest updates and features...",
    date: "Dec 1",
  },
  {
    id: "2",
    from: "updates@company.com",
    subject: "Product Update Newsletter",
    snippet: "We've released new features that you'll love...",
    date: "Nov 28",
  },
];

const mockRules = [
  {
    id: "1",
    name: "Newsletter Filter",
    matchCount: 47,
    labels: ["Work", "Important"],
    messages: mockMessages,
  },
  {
    id: "2",
    name: "Client Emails",
    matchCount: 23,
    labels: ["Work"],
    messages: mockMessages,
  },
  {
    id: "3",
    name: "Personal Receipts",
    matchCount: 15,
    labels: ["Personal", "Archive"],
    messages: mockMessages,
  },
];

export default function Dashboard() {
  const [currentAccountId, setCurrentAccountId] = useState("1");
  const [searchQuery, setSearchQuery] = useState("");
  const [showRuleBuilder, setShowRuleBuilder] = useState(false);
  const [ruleName, setRuleName] = useState("");
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [combinator, setCombinator] = useState<"AND" | "OR">("AND");
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  const handleCreateRule = () => {
    setRuleName("");
    setConditions([]);
    setCombinator("AND");
    setSelectedLabels([]);
    setQuery("");
    setShowRuleBuilder(true);
  };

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
                accounts={mockAccounts}
                currentAccountId={currentAccountId}
                onAccountChange={setCurrentAccountId}
                onAddAccount={() => console.log("Add account")}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <ImportExportButtons
                onImport={(file) => console.log("Import:", file.name)}
                onExport={() => console.log("Export")}
              />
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
            <h2 className="text-lg font-medium">Filter Rules ({mockRules.length})</h2>
            {mockRules.map((rule) => (
              <RuleListItem
                key={rule.id}
                ruleName={rule.name}
                matchCount={rule.matchCount}
                labels={rule.labels}
                messages={rule.messages}
                onOpenInGmail={() => window.open(`https://mail.google.com/mail/u/0/#search/${rule.name}`, "_blank")}
                onEdit={() => {
                  setRuleName(rule.name);
                  setShowRuleBuilder(true);
                }}
                onDelete={() => console.log("Delete", rule.id)}
                onDuplicate={() => console.log("Duplicate", rule.id)}
              />
            ))}
          </div>
        </div>
      </main>

      <Dialog open={showRuleBuilder} onOpenChange={setShowRuleBuilder}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{ruleName ? "Edit Rule" : "Create New Rule"}</DialogTitle>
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
            availableLabels={mockLabels}
            query={query}
            onQueryChange={setQuery}
          />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowRuleBuilder(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button onClick={() => {
              console.log("Save rule:", { ruleName, conditions, combinator, selectedLabels, query });
              setShowRuleBuilder(false);
            }} data-testid="button-save-rule">
              Save Rule
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
