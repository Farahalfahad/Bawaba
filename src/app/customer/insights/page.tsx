"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Lightbulb,
  TrendingUp,
  PiggyBank,
  AlertTriangle,
  Package,
  Check,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { formatCurrency, formatDate, getCategoryIcon } from "@/lib/utils";
import { savingsInsights, getSpendingByCategory } from "@/lib/data/store";
import { getProductById } from "@/lib/data/products";
import { getBankById } from "@/lib/data/banks";
import { SavingsInsight } from "@/lib/types";

const insightIcons = {
  spending_pattern: TrendingUp,
  saving_opportunity: PiggyBank,
  product_recommendation: Package,
  budget_alert: AlertTriangle,
};

const insightColors = {
  spending_pattern: 'text-blue-600 bg-blue-100',
  saving_opportunity: 'text-green-600 bg-green-100',
  product_recommendation: 'text-purple-600 bg-purple-100',
  budget_alert: 'text-amber-600 bg-amber-100',
};

export default function InsightsPage() {
  const [insights, setInsights] = useState<SavingsInsight[]>([]);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [spending, setSpending] = useState<{ category: string; amount: number }[]>([]);

  useEffect(() => {
    // Load insights for the logged-in user
    const customerInsights = savingsInsights.filter(i => i.customerId === 'cust-1');
    setInsights(customerInsights);

    // Load spending breakdown
    const customerSpending = getSpendingByCategory('cust-1');
    setSpending(customerSpending);
  }, []);

  const filteredInsights = activeTab === 'all'
    ? insights
    : insights.filter(i => i.type === activeTab);

  const unreadCount = insights.filter(i => !i.isRead).length;
  const totalPotentialSavings = insights.reduce((sum, i) => sum + (i.potentialSavings || 0), 0);

  const markAsRead = (insightId: string) => {
    setInsights(prev =>
      prev.map(i => i.id === insightId ? { ...i, isRead: true } : i)
    );
  };

  const getInsightProduct = (insight: SavingsInsight) => {
    if (!insight.relatedProductId) return null;
    const product = getProductById(insight.relatedProductId);
    if (!product) return null;
    const bank = getBankById(product.bankId);
    return { product, bank };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Smart Insights</h1>
        <p className="text-muted-foreground">Personalized recommendations to help you save money</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread Insights</CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadCount}</div>
            <p className="text-xs text-muted-foreground">
              New recommendations for you
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Potential Savings</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalPotentialSavings)}</div>
            <p className="text-xs text-muted-foreground">
              Per month if you follow all insights
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Insights</CardTitle>
            <Lightbulb className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.length}</div>
            <p className="text-xs text-muted-foreground">
              Generated for your profile
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Insights List */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="all">
                All
                {unreadCount > 0 && (
                  <Badge variant="secondary" className="ml-2">{unreadCount}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="spending_pattern">Spending</TabsTrigger>
              <TabsTrigger value="saving_opportunity">Savings</TabsTrigger>
              <TabsTrigger value="product_recommendation">Products</TabsTrigger>
              <TabsTrigger value="budget_alert">Alerts</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4">
              {filteredInsights.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <Lightbulb className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">No insights in this category</p>
                    <p className="text-sm">Check back later for new recommendations</p>
                  </CardContent>
                </Card>
              ) : (
                filteredInsights.map((insight) => {
                  const Icon = insightIcons[insight.type];
                  const colorClass = insightColors[insight.type];
                  const productInfo = getInsightProduct(insight);

                  return (
                    <Card key={insight.id} className={insight.isRead ? 'opacity-75' : ''}>
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <div className={`h-12 w-12 rounded-full flex items-center justify-center ${colorClass}`}>
                            <Icon className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold">{insight.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {insight.description}
                                </p>
                              </div>
                              {!insight.isRead && (
                                <Badge variant="info" className="ml-2">New</Badge>
                              )}
                            </div>

                            {insight.potentialSavings && (
                              <div className="mt-3 flex items-center gap-2">
                                <span className="text-sm font-medium text-green-600">
                                  Potential savings: {formatCurrency(insight.potentialSavings)}/month
                                </span>
                              </div>
                            )}

                            {insight.relatedCategory && (
                              <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                                <span className="text-lg">{getCategoryIcon(insight.relatedCategory)}</span>
                                <span className="capitalize">{insight.relatedCategory}</span>
                              </div>
                            )}

                            {productInfo && (
                              <div className="mt-3 p-3 rounded-lg bg-muted flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div
                                    className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                                    style={{ backgroundColor: productInfo.bank?.primaryColor }}
                                  >
                                    {productInfo.bank?.name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium">{productInfo.product.name}</p>
                                    <p className="text-xs text-muted-foreground">{productInfo.bank?.name}</p>
                                  </div>
                                </div>
                                <Link href="/customer/products">
                                  <Button size="sm" variant="outline">
                                    View <ArrowRight className="h-3 w-3 ml-1" />
                                  </Button>
                                </Link>
                              </div>
                            )}

                            <div className="mt-4 flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">
                                {formatDate(insight.createdAt)}
                              </span>
                              {!insight.isRead && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => markAsRead(insight.id)}
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Mark as Read
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Spending Overview */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Spending Overview</CardTitle>
              <CardDescription>Your expenses this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {spending.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">No spending data</p>
                ) : (
                  spending.map(({ category, amount }) => (
                    <div key={category} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{getCategoryIcon(category)}</span>
                        <span className="capitalize">{category}</span>
                      </div>
                      <span className="font-medium">{formatCurrency(amount)}</span>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tips</CardTitle>
              <CardDescription>How to save more</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Check className="h-3 w-3 text-green-600" />
                  </div>
                  <p>Review your subscriptions and cancel unused services</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Check className="h-3 w-3 text-green-600" />
                  </div>
                  <p>Set up automatic transfers to your savings account</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Check className="h-3 w-3 text-green-600" />
                  </div>
                  <p>Compare credit card rewards to maximize cashback</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Check className="h-3 w-3 text-green-600" />
                  </div>
                  <p>Check for better deposit rates when your term ends</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
