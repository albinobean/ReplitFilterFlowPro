import { useState } from "react";
import EmailPillInput from "../EmailPillInput";

export default function EmailPillInputExample() {
  const [emails, setEmails] = useState(["user@example.com", "admin@company.com"]);

  return (
    <EmailPillInput
      emails={emails}
      onChange={setEmails}
      placeholder="Enter email addresses..."
    />
  );
}
