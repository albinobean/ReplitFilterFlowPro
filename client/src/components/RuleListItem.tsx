import { useState } from "react";
import { ChevronDown, ChevronRight, MoreVertical, Mail, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Message {
  id: string;
  from: string;
  subject: string;
  snippet: string;
  date: string;
}

interface RuleListItemProps {
  ruleName: string;
  matchCount: number;
  labels: string[];
  isParent?: boolean;
  hasChildren?: boolean;
  messages: Message[];
  onOpenInGmail: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

export default function RuleListItem({
  ruleName,
  matchCount,
  labels,
  isParent = false,
  hasChildren = false,
  messages,
  onOpenInGmail,
  onEdit,
  onDelete,
  onDuplicate,
}: RuleListItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card className="overflow-hidden" data-testid={`card-rule-${ruleName}`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          <Collapsible open={isExpanded} onOpenChange={setIsExpanded} className="flex-1">
            <div className="flex items-center gap-3">
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-expand-rule">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              </CollapsibleTrigger>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium" data-testid="text-rule-name">{ruleName}</h3>
                  {isParent && (
                    <Badge variant="outline" className="text-xs">
                      Parent
                    </Badge>
                  )}
                </div>
                {labels.length > 0 && (
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {labels.map((label, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {label}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onOpenInGmail}
                  data-testid="button-match-count"
                >
                  {matchCount} {matchCount === 1 ? "match" : "matches"}
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" data-testid="button-rule-menu">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={onEdit} data-testid="menu-edit">
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onDuplicate} data-testid="menu-duplicate">
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onDelete} className="text-destructive" data-testid="menu-delete">
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <CollapsibleContent className="mt-4">
              <div className="space-y-2 border-t pt-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-2">
                  Preview ({messages.length} of {matchCount})
                </h4>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className="p-3 border rounded-md hover-elevate cursor-pointer"
                    onClick={() => console.log("Open message", message.id)}
                    data-testid={`message-preview-${message.id}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                          <span className="text-sm font-medium truncate">{message.from}</span>
                        </div>
                        <p className="text-sm font-medium mt-1 truncate">{message.subject}</p>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {message.snippet}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                        <Calendar className="h-3 w-3" />
                        <span>{message.date}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>
    </Card>
  );
}
