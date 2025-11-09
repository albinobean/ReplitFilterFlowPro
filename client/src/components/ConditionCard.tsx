import { X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import EmailPillInput from "./EmailPillInput";

export type ConditionType = "from" | "to" | "subject" | "hasWords" | "doesNotHave" | "hasAttachment" | "size";

export interface Condition {
  id: string;
  type: ConditionType;
  value: string | string[];
}

interface ConditionCardProps {
  condition: Condition;
  onChange: (condition: Condition) => void;
  onRemove: () => void;
}

const conditionLabels: Record<ConditionType, string> = {
  from: "From",
  to: "To",
  subject: "Subject",
  hasWords: "Has words",
  doesNotHave: "Doesn't have",
  hasAttachment: "Has attachment",
  size: "Size (MB)",
};

export default function ConditionCard({ condition, onChange, onRemove }: ConditionCardProps) {
  const isEmailField = condition.type === "from" || condition.type === "to";
  const isAttachment = condition.type === "hasAttachment";

  return (
    <Card className="p-4" data-testid={`card-condition-${condition.id}`}>
      <div className="flex items-start gap-3">
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <Select
              value={condition.type}
              onValueChange={(value: ConditionType) => {
                const newValue = value === "from" || value === "to" ? [] : "";
                onChange({ ...condition, type: value, value: newValue });
              }}
            >
              <SelectTrigger className="w-[180px]" data-testid="select-condition-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(conditionLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="icon"
              onClick={onRemove}
              data-testid="button-remove-condition"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {!isAttachment && (
            isEmailField ? (
              <EmailPillInput
                emails={Array.isArray(condition.value) ? condition.value : []}
                onChange={(emails) => onChange({ ...condition, value: emails })}
                placeholder={`Enter ${conditionLabels[condition.type].toLowerCase()} addresses...`}
              />
            ) : (
              <Input
                type="text"
                value={typeof condition.value === "string" ? condition.value : ""}
                onChange={(e) => onChange({ ...condition, value: e.target.value })}
                placeholder={`Enter ${conditionLabels[condition.type].toLowerCase()}...`}
                data-testid="input-condition-value"
              />
            )
          )}
        </div>
      </div>
    </Card>
  );
}
