import { useState } from "react";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ConditionCard, { Condition } from "./ConditionCard";
import LabelPicker from "./LabelPicker";

interface Label {
  id: string;
  name: string;
  color: string;
}

interface RuleBuilderProps {
  ruleName: string;
  onRuleNameChange: (name: string) => void;
  conditions: Condition[];
  onConditionsChange: (conditions: Condition[]) => void;
  combinator: "AND" | "OR";
  onCombinatorChange: (combinator: "AND" | "OR") => void;
  selectedLabels: string[];
  onLabelsChange: (labels: string[]) => void;
  availableLabels: Label[];
  query: string;
  onQueryChange: (query: string) => void;
}

export default function RuleBuilder({
  ruleName,
  onRuleNameChange,
  conditions,
  onConditionsChange,
  combinator,
  onCombinatorChange,
  selectedLabels,
  onLabelsChange,
  availableLabels,
  query,
  onQueryChange,
}: RuleBuilderProps) {
  const [activeTab, setActiveTab] = useState("visual");

  const addCondition = () => {
    const newCondition: Condition = {
      id: Date.now().toString(),
      type: "from",
      value: [],
    };
    onConditionsChange([...conditions, newCondition]);
  };

  const updateCondition = (id: string, updatedCondition: Condition) => {
    onConditionsChange(
      conditions.map((c) => (c.id === id ? updatedCondition : c))
    );
  };

  const removeCondition = (id: string) => {
    onConditionsChange(conditions.filter((c) => c.id !== id));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rule Configuration</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="rule-name">Rule Name</Label>
          <Input
            id="rule-name"
            value={ruleName}
            onChange={(e) => onRuleNameChange(e.target.value)}
            placeholder="Enter rule name..."
            data-testid="input-rule-name"
          />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="visual" data-testid="tab-visual">Visual Builder</TabsTrigger>
            <TabsTrigger value="query" data-testid="tab-query">Query</TabsTrigger>
          </TabsList>

          <TabsContent value="visual" className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Conditions</Label>
                <Select value={combinator} onValueChange={(v: "AND" | "OR") => onCombinatorChange(v)}>
                  <SelectTrigger className="w-[120px]" data-testid="select-combinator">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AND">Match ALL</SelectItem>
                    <SelectItem value="OR">Match ANY</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {conditions.map((condition, index) => (
                <div key={condition.id}>
                  <ConditionCard
                    condition={condition}
                    onChange={(updated) => updateCondition(condition.id, updated)}
                    onRemove={() => removeCondition(condition.id)}
                  />
                  {index < conditions.length - 1 && (
                    <div className="flex justify-center my-2">
                      <span className="text-xs font-medium text-muted-foreground px-3 py-1 bg-muted rounded-full">
                        {combinator}
                      </span>
                    </div>
                  )}
                </div>
              ))}

              <Button
                variant="outline"
                onClick={addCondition}
                className="w-full"
                data-testid="button-add-condition"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Condition
              </Button>
            </div>

            <div className="space-y-2">
              <Label>Apply Labels</Label>
              <LabelPicker
                selectedLabels={selectedLabels}
                onChange={onLabelsChange}
                availableLabels={availableLabels}
              />
            </div>
          </TabsContent>

          <TabsContent value="query" className="space-y-2">
            <Label htmlFor="query">Gmail Query</Label>
            <Textarea
              id="query"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="from:example@gmail.com OR subject:important"
              className="font-mono text-sm min-h-[150px]"
              data-testid="textarea-query"
            />
            <p className="text-xs text-muted-foreground">
              Edit the Gmail query directly. Changes here won't sync back to visual builder.
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
