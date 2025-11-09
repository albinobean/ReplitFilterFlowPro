import type { FilterCondition } from "@shared/schema";

export function buildGmailQuery(conditions: FilterCondition[], combinator: "AND" | "OR"): string {
  if (conditions.length === 0) return "";

  const queryParts = conditions.map((condition) => {
    const value = condition.value;
    
    switch (condition.type) {
      case "from":
        if (Array.isArray(value)) {
          return value.map((email) => `from:${email}`).join(" OR ");
        }
        return `from:${value}`;
      
      case "to":
        if (Array.isArray(value)) {
          return value.map((email) => `to:${email}`).join(" OR ");
        }
        return `to:${value}`;
      
      case "subject":
        return `subject:(${value})`;
      
      case "hasWords":
        return value;
      
      case "doesNotHave":
        return `-({${value}})`;
      
      case "hasAttachment":
        return "has:attachment";
      
      case "size":
        return `larger:${value}M`;
      
      default:
        return "";
    }
  }).filter(Boolean);

  if (queryParts.length === 0) return "";
  if (queryParts.length === 1) return queryParts[0];

  const operator = combinator === "AND" ? " " : " OR ";
  return combinator === "AND" 
    ? `(${queryParts.join(operator)})`
    : queryParts.join(operator);
}
