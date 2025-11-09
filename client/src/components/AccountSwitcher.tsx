import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

interface Account {
  id: string;
  email: string;
  avatarUrl?: string;
}

interface AccountSwitcherProps {
  accounts: Account[];
  currentAccountId: string;
  onAccountChange: (accountId: string) => void;
  onAddAccount: () => void;
}

export default function AccountSwitcher({
  accounts,
  currentAccountId,
  onAccountChange,
  onAddAccount,
}: AccountSwitcherProps) {
  const currentAccount = accounts.find((acc) => acc.id === currentAccountId);

  if (!currentAccount) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-between gap-2"
          data-testid="button-account-switcher"
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Avatar className="h-6 w-6">
              <AvatarImage src={currentAccount.avatarUrl} />
              <AvatarFallback className="text-xs">
                {currentAccount.email.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="truncate text-sm">{currentAccount.email}</span>
          </div>
          <ChevronsUpDown className="h-4 w-4 opacity-50 flex-shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[280px]" align="start">
        <DropdownMenuLabel>Connected Accounts</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {accounts.map((account) => (
          <DropdownMenuItem
            key={account.id}
            onClick={() => onAccountChange(account.id)}
            className="gap-2"
            data-testid={`menu-account-${account.id}`}
          >
            <Avatar className="h-6 w-6">
              <AvatarImage src={account.avatarUrl} />
              <AvatarFallback className="text-xs">
                {account.email.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="flex-1 truncate">{account.email}</span>
            {account.id === currentAccountId && (
              <>
                <Badge variant="secondary" className="text-xs">Active</Badge>
                <Check className="h-4 w-4" />
              </>
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onAddAccount} data-testid="menu-add-account">
          <Plus className="mr-2 h-4 w-4" />
          Add Account
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
