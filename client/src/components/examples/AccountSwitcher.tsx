import { useState } from "react";
import AccountSwitcher from "../AccountSwitcher";

const mockAccounts = [
  { id: "1", email: "john.doe@gmail.com" },
  { id: "2", email: "work@company.com" },
];

export default function AccountSwitcherExample() {
  const [currentAccountId, setCurrentAccountId] = useState("1");

  return (
    <AccountSwitcher
      accounts={mockAccounts}
      currentAccountId={currentAccountId}
      onAccountChange={setCurrentAccountId}
      onAddAccount={() => console.log("Add account")}
    />
  );
}
