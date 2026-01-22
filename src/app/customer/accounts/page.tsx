"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Wallet,
  Plus,
  RefreshCw,
  ArrowUpRight,
  ArrowDownLeft,
  Check,
} from "lucide-react";
import { formatCurrency, formatDate, getCategoryIcon } from "@/lib/utils";
import { linkedAccounts, transactions } from "@/lib/data/store";
import { getBankById, kuwaitBanks } from "@/lib/data/banks";
import { LinkedAccount, Transaction } from "@/lib/types";

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<LinkedAccount[]>([]);
  const [accountTransactions, setAccountTransactions] = useState<Record<string, Transaction[]>>({});
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [linkStep, setLinkStep] = useState(1);
  const [selectedBank, setSelectedBank] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [linking, setLinking] = useState(false);

  useEffect(() => {
    // Load accounts for the logged-in user
    const customerAccounts = linkedAccounts.filter(a => a.customerId === 'cust-1');
    setAccounts(customerAccounts);

    // Load transactions for each account
    const txnsByAccount: Record<string, Transaction[]> = {};
    customerAccounts.forEach(account => {
      txnsByAccount[account.id] = transactions
        .filter(t => t.accountId === account.id)
        .sort((a, b) => b.date.getTime() - a.date.getTime());
    });
    setAccountTransactions(txnsByAccount);

    if (customerAccounts.length > 0) {
      setSelectedAccount(customerAccounts[0].id);
    }
  }, []);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const currentAccount = accounts.find(a => a.id === selectedAccount);
  const currentTransactions = selectedAccount ? accountTransactions[selectedAccount] || [] : [];

  const handleLinkAccount = () => {
    setLinking(true);
    // Simulate linking process
    setTimeout(() => {
      setLinking(false);
      setLinkStep(3);
      setTimeout(() => {
        setShowLinkDialog(false);
        setLinkStep(1);
        setSelectedBank("");
        setAccountNumber("");
      }, 2000);
    }, 2000);
  };

  const getSpendingByCategory = () => {
    if (!selectedAccount) return [];
    const txns = currentTransactions.filter(t => t.type === 'debit');
    const spending: Record<string, number> = {};
    txns.forEach(t => {
      spending[t.category] = (spending[t.category] || 0) + t.amount;
    });
    return Object.entries(spending)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Accounts</h1>
          <p className="text-muted-foreground">Manage your linked bank accounts</p>
        </div>
        <Button onClick={() => setShowLinkDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Link New Account
        </Button>
      </div>

      {/* Total Balance */}
      <Card className="bg-primary text-primary-foreground">
        <CardHeader>
          <CardDescription className="text-primary-foreground/70">Total Balance</CardDescription>
          <CardTitle className="text-4xl">{formatCurrency(totalBalance)}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-primary-foreground/80">
            Across {accounts.length} linked account{accounts.length !== 1 ? 's' : ''}
          </p>
        </CardContent>
      </Card>

      {/* Accounts List */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {accounts.map((account) => {
          const bank = getBankById(account.bankId);
          const isSelected = account.id === selectedAccount;
          return (
            <Card
              key={account.id}
              className={`cursor-pointer transition-all ${isSelected ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
              onClick={() => setSelectedAccount(account.id)}
            >
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-12 w-12 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: bank?.primaryColor || '#666' }}
                    >
                      {bank?.name.split(' ').map(w => w[0]).join('').slice(0, 3)}
                    </div>
                    <div>
                      <p className="font-semibold">{bank?.name}</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {account.accountType} {account.accountNumber}
                      </p>
                    </div>
                  </div>
                  {isSelected && (
                    <Badge variant="secondary">Selected</Badge>
                  )}
                </div>
                <div>
                  <p className="text-2xl font-bold">{formatCurrency(account.balance)}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <RefreshCw className="h-3 w-3" />
                    Last synced {formatDate(account.lastSynced)}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Account Details */}
      {currentAccount && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Transactions */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                {getBankById(currentAccount.bankId)?.name} - {currentAccount.accountNumber}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {currentTransactions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No transactions found</p>
                  </div>
                ) : (
                  currentTransactions.map((txn) => (
                    <div key={txn.id} className="flex items-center justify-between py-3 border-b last:border-0">
                      <div className="flex items-center gap-4">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                          txn.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {txn.type === 'credit' ? (
                            <ArrowDownLeft className="h-5 w-5 text-green-600" />
                          ) : (
                            <ArrowUpRight className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{txn.description}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{formatDate(txn.date)}</span>
                            <span>•</span>
                            <span className="capitalize">{txn.category}</span>
                          </div>
                        </div>
                      </div>
                      <p className={`font-semibold ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                        {txn.type === 'credit' ? '+' : '-'}{formatCurrency(txn.amount)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Spending Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Spending Breakdown</CardTitle>
              <CardDescription>This month&apos;s expenses by category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {getSpendingByCategory().map(({ category, amount }) => (
                  <div key={category} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{getCategoryIcon(category)}</span>
                      <span className="capitalize">{category}</span>
                    </div>
                    <span className="font-medium">{formatCurrency(amount)}</span>
                  </div>
                ))}
                {getSpendingByCategory().length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No spending data</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Link Account Dialog */}
      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent className="sm:max-w-md">
          {linkStep === 1 && (
            <>
              <DialogHeader>
                <DialogTitle>Link Bank Account</DialogTitle>
                <DialogDescription>
                  Connect your bank account to track your finances
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 space-y-4">
                <div className="space-y-2">
                  <Label>Select Bank</Label>
                  <Select value={selectedBank} onValueChange={setSelectedBank}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose your bank" />
                    </SelectTrigger>
                    <SelectContent>
                      {kuwaitBanks.map((bank) => (
                        <SelectItem key={bank.id} value={bank.id}>
                          <div className="flex items-center gap-2">
                            <div
                              className="h-6 w-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                              style={{ backgroundColor: bank.primaryColor }}
                            >
                              {bank.name.charAt(0)}
                            </div>
                            {bank.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowLinkDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setLinkStep(2)} disabled={!selectedBank}>
                  Continue
                </Button>
              </DialogFooter>
            </>
          )}

          {linkStep === 2 && (
            <>
              <DialogHeader>
                <DialogTitle>Enter Account Details</DialogTitle>
                <DialogDescription>
                  Provide your account information
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                  <div
                    className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: getBankById(selectedBank)?.primaryColor }}
                  >
                    {getBankById(selectedBank)?.name.charAt(0)}
                  </div>
                  <span className="font-medium">{getBankById(selectedBank)?.name}</span>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accountNumber">Account Number / IBAN</Label>
                  <Input
                    id="accountNumber"
                    placeholder="Enter your account number"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                  />
                </div>
                <div className="p-3 rounded-lg bg-blue-50 text-sm text-blue-800">
                  <p>Your credentials are encrypted and never stored. We use secure banking protocols.</p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setLinkStep(1)}>
                  Back
                </Button>
                <Button onClick={handleLinkAccount} disabled={!accountNumber || linking}>
                  {linking ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Linking...
                    </>
                  ) : (
                    'Link Account'
                  )}
                </Button>
              </DialogFooter>
            </>
          )}

          {linkStep === 3 && (
            <div className="py-8 text-center">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Account Linked!</h3>
              <p className="text-muted-foreground">
                Your {getBankById(selectedBank)?.name} account has been successfully linked.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
