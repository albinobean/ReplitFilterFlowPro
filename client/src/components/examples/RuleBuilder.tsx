import { useState } from "react";
import RuleBuilder from "../RuleBuilder";
import { Condition } from "../ConditionCard";

const mockLabels = [
  { id: "1", name: "Work", color: "#4285f4" },
  { id: "2", name: "Personal", color: "#ea4335" },
  { id: "3", name: "Important", color: "#fbbc04" },
];

export default function RuleBuilderExample() {
  const [ruleName, setRuleName] = useState("Newsletter Filter");
  const [conditions, setConditions] = useState<Condition[]>([
    { id: "1", type: "from", value: ["newsletter@company.com"] },
    { id: "2", type: "subject", value: "Newsletter" },
  ]);
  const [combinator, setCombinator] = useState<"AND" | "OR">("OR");
  const [selectedLabels, setSelectedLabels] = useState<string[]>(["1"]);
  const [query, setQuery] = useState("from:newsletter@company.com OR subject:Newsletter");

  return (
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
  );
}
