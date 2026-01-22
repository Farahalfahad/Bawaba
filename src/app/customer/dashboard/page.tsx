"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  CreditCard,
  PiggyBank,
  Lightbulb,
  FileText,
  Plus,
} from "lucide-react";
import { formatCurrency, formatDate, getCategoryIcon } from "@/lib/utils";
import { linkedAccounts, transactions, savingsInsights, productRequests, bankOffers } from "@/lib/data/store";
import { getBankById } from "@/lib/data/banks";
import { LinkedAccount, Transaction, SavingsInsight, ProductRequest, BankOffer } from "@/lib/types";

export default function CustomerDashboard() {
  const [accounts, setAccounts] = useState<LinkedAccount[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [insights, setInsights] = useState<SavingsInsight[]>([]);
  const [requests, setRequests] = useState<ProductRequest[]>([]);
  const [offers, setOffers] = useState<BankOffer[]>([]);

  useEffect(() => {
    // In a real app, this would fetch from an API based on the logged-in user
    const customerAccounts = linkedAccounts.filter(a => a.customerId === 'cust-1');
    setAccounts(customerAccounts);

    const accountIds = customerAccounts.map(a => a.id);
    const customerTransactions = transactions
      .filter(t => accountIds.includes(t.accountId))
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5);
    setRecentTransactions(customerTransactions);

    const customerInsights = savingsInsights
      .filter(i => i.customerId === 'cust-1' && !i.isRead)
      .slice(0, 3);
    setInsights(customerInsights);

    const customerRequests = productRequests
      .filter(r => r.customerId === 'cust-1')
      .slice(0, 3);
    setRequests(customerRequests);

    const requestIds = customerRequests.map(r => r.id);
    const customerOffers = bankOffers.filter(o => requestIds.includes(o.requestId));
    setOffers(customerOffers);
  }, []);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'reviewing': return 'info';
      case 'offers_received': return 'success';
      case 'accepted': return 'success';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here&apos;s your financial overview.</p>
        </div>
        <Link href="/customer/accounts">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Link Account
          </Button>
        </Link>
      </div>

      {/* Balance Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalBalance)}</div>
            <p className="text-xs text-muted-foreground">
              Across {accounts.length} linked accounts
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{requests.filter(r => r.status !== 'completed' && r.status !== 'rejected').length}</div>
            <p className="text-xs text-muted-foreground">
              {offers.filter(o => o.status === 'pending').length} pending offers
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Potential Savings</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(insights.reduce((sum, i) => sum + (i.potentialSavings || 0), 0))}
            </div>
            <p className="text-xs text-muted-foreground">
              Based on {insights.length} insights
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Linked Accounts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Linked Accounts</CardTitle>
              <CardDescription>Your connected bank accounts</CardDescription>
            </div>
            <Link href="/customer/accounts">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {accounts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No accounts linked yet</p>
                  <Link href="/customer/accounts">
                    <Button variant="link" className="mt-2">Link your first account</Button>
                  </Link>
                </div>
              ) : (
                accounts.map((account) => {
                  const bank = getBankById(account.bankId);
                  return (
                    <div
                      key={account.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold text-xs"
                          style={{ backgroundColor: bank?.primaryColor || '#666' }}
                        >
                          {bank?.name.split(' ').map(w => w[0]).join('').slice(0, 3)}
                        </div>
                        <div>
                          <p className="font-medium">{bank?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {account.accountType.charAt(0).toUpperCase() + account.accountType.slice(1)} {account.accountNumber}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(account.balance)}</p>
                        <p className="text-xs text-muted-foreground">
                          Updated {formatDate(account.lastSynced)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your latest financial activity</CardDescription>
            </div>
            <Link href="/customer/accounts">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No recent transactions</p>
                </div>
              ) : (
                recentTransactions.map((txn) => (
                  <div key={txn.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-lg">
                        {getCategoryIcon(txn.category)}
                      </div>
                      <div>
                        <p className="font-medium">{txn.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(txn.date)}
                        </p>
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
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Savings Insights */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Smart Insights</CardTitle>
              <CardDescription>Personalized recommendations for you</CardDescription>
            </div>
            <Link href="/customer/insights">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {insights.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Lightbulb className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No new insights</p>
                </div>
              ) : (
                insights.map((insight) => (
                  <div key={insight.id} className="p-4 rounded-lg border bg-muted/50">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-medium">{insight.title}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {insight.description}
                        </p>
                        {insight.potentialSavings && (
                          <p className="text-sm text-green-600 font-medium mt-2">
                            Potential savings: {formatCurrency(insight.potentialSavings)}/month
                          </p>
                        )}
                      </div>
                      <Badge variant={insight.type === 'budget_alert' ? 'warning' : 'info'}>
                        {insight.type.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Product Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Your Requests</CardTitle>
              <CardDescription>Track your product applications</CardDescription>
            </div>
            <Link href="/customer/requests">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No active requests</p>
                  <Link href="/customer/products">
                    <Button variant="link" className="mt-2">Browse products</Button>
                  </Link>
                </div>
              ) : (
                requests.map((request) => {
                  const requestOffers = offers.filter(o => o.requestId === request.id);
                  return (
                    <div key={request.id} className="p-4 rounded-lg border">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium capitalize">
                            {request.productCategory.replace('_', ' ')}
                          </p>
                          {request.requestedAmount && (
                            <p className="text-sm text-muted-foreground">
                              {formatCurrency(request.requestedAmount)}
                            </p>
                          )}
                        </div>
                        <Badge variant={getStatusColor(request.status) as 'success' | 'warning' | 'info' | 'destructive' | 'secondary'}>
                          {request.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      {requestOffers.length > 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">
                            {requestOffers.length} offer{requestOffers.length !== 1 ? 's' : ''} received
                          </span>
                          <Link href="/customer/requests" className="text-primary hover:underline">
                            View offers
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/customer/products?category=personal_loan">
              <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
                <CreditCard className="h-6 w-6" />
                <span>Apply for Loan</span>
              </Button>
            </Link>
            <Link href="/customer/products?category=credit_card">
              <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
                <CreditCard className="h-6 w-6" />
                <span>Get Credit Card</span>
              </Button>
            </Link>
            <Link href="/customer/products?category=fixed_deposit">
              <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
                <PiggyBank className="h-6 w-6" />
                <span>Open Deposit</span>
              </Button>
            </Link>
            <Link href="/customer/insights">
              <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
                <Lightbulb className="h-6 w-6" />
                <span>View Insights</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
