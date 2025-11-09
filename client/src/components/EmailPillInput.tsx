import { useState } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface EmailPillInputProps {
  emails: string[];
  onChange: (emails: string[]) => void;
  placeholder?: string;
  className?: string;
}

export default function EmailPillInput({ emails, onChange, placeholder = "Add email...", className }: EmailPillInputProps) {
  const [inputValue, setInputValue] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === "," || e.key === " ") {
      e.preventDefault();
      addEmail();
    } else if (e.key === "Backspace" && inputValue === "" && emails.length > 0) {
      removeEmail(emails.length - 1);
    }
  };

  const addEmail = () => {
    const trimmedEmail = inputValue.trim();
    if (trimmedEmail && !emails.includes(trimmedEmail)) {
      onChange([...emails, trimmedEmail]);
      setInputValue("");
    }
  };

  const removeEmail = (index: number) => {
    onChange(emails.filter((_, i) => i !== index));
  };

  return (
    <div className={`flex flex-wrap gap-2 p-3 border rounded-md bg-background ${className || ""}`}>
      {emails.map((email, index) => (
        <Badge 
          key={index} 
          variant="secondary" 
          className="gap-1 pr-1 text-xs"
          data-testid={`pill-email-${index}`}
        >
          <span className="max-w-[200px] truncate">{email}</span>
          <button
            type="button"
            onClick={() => removeEmail(index)}
            className="hover-elevate active-elevate-2 rounded-sm h-4 w-4 flex items-center justify-center"
            data-testid={`button-remove-email-${index}`}
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      <Input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={addEmail}
        placeholder={emails.length === 0 ? placeholder : ""}
        className="flex-1 min-w-[120px] border-0 p-0 h-6 focus-visible:ring-0"
        data-testid="input-email"
      />
    </div>
  );
}
