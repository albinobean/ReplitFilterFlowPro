import RuleListItem from "../RuleListItem";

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

export default function RuleListItemExample() {
  return (
    <RuleListItem
      ruleName="Newsletter Filter"
      matchCount={47}
      labels={["Work", "Important"]}
      messages={mockMessages}
      onOpenInGmail={() => console.log("Open in Gmail")}
      onEdit={() => console.log("Edit rule")}
      onDelete={() => console.log("Delete rule")}
      onDuplicate={() => console.log("Duplicate rule")}
    />
  );
}
