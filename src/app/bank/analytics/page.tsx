"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  FileText,
  DollarSign,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { productRequests, bankOffers } from "@/lib/data/store";
import { getAllProducts, getProductsByBank, getCategoryLabel } from "@/lib/data/products";
import { getBankById, kuwaitBanks } from "@/lib/data/banks";
import { ProductCategory, BankProduct } from "@/lib/types";

const categories: ProductCategory[] = [
  'personal_loan',
  'credit_card',
  'home_loan',
  'car_loan',
  'fixed_deposit',
];

export default function BankAnalyticsPage() {
  const [bankId, setBankId] = useState<string>('nbk');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('personal_loan');
  const [allProducts, setAllProducts] = useState<BankProduct[]>([]);
  const [bankProducts, setBankProducts] = useState<BankProduct[]>([]);

  const bank = getBankById(bankId);

  useEffect(() => {
    // Fetch session to get bankId
    const fetchSession = async () => {
      try {
        const response = await fetch('/api/auth/session');
        const data = await response.json();
        if (data.user?.bankId) {
          setBankId(data.user.bankId);
        }
      } catch (error) {
        console.error('Failed to fetch session', error);
      }
    };
    fetchSession();
  }, []);

  useEffect(() => {
    setAllProducts(getAllProducts());
    setBankProducts(getProductsByBank(bankId));
  }, [bankId]);

  // Calculate metrics
  const totalRequests = productRequests.length;
  const bankOffersList = bankOffers.filter(o => o.bankId === bankId);
  const totalOffers = bankOffersList.length;
  const acceptedOffers = bankOffersList.filter(o => o.status === 'accepted').length;
  const conversionRate = totalOffers > 0 ? (acceptedOffers / totalOffers) * 100 : 0;
  const totalDisbursed = bankOffersList
    .filter(o => o.status === 'accepted')
    .reduce((sum, o) => sum + o.offeredAmount, 0);

  // Get rate comparison for selected category
  const getCategoryRates = (category: ProductCategory) => {
    const isLoan = ['personal_loan', 'home_loan', 'car_loan', 'business_loan'].includes(category);
    const rateField = isLoan ? 'interestRate' : (category === 'fixed_deposit' ? 'depositRate' : 'annualFee');

    return kuwaitBanks.map(b => {
      const products = allProducts.filter(p => p.bankId === b.id && p.category === category);
      if (products.length === 0) return { bank: b, rate: null, productCount: 0 };
      const avgRate = products.reduce((sum, p) => sum + ((p as Record<string, unknown>)[rateField] as number || 0), 0) / products.length;
      return { bank: b, rate: avgRate, productCount: products.length };
    }).filter(b => b.rate !== null).sort((a, b) => {
      if (a.rate === null) return 1;
      if (b.rate === null) return -1;
      return isLoan ? a.rate - b.rate : b.rate - a.rate;
    });
  };

  const categoryRates = getCategoryRates(selectedCategory);
  const ourPosition = categoryRates.findIndex(r => r.bank.id === bankId) + 1;
  const ourRate = categoryRates.find(r => r.bank.id === bankId)?.rate || 0;
  const bestRate = categoryRates[0]?.rate || 0;
  const worstRate = categoryRates[categoryRates.length - 1]?.rate || 0;
  const marketAvg = categoryRates.length > 0
    ? categoryRates.reduce((sum, r) => sum + (r.rate || 0), 0) / categoryRates.length
    : 0;

  const isLoan = ['personal_loan', 'home_loan', 'car_loan', 'business_loan'].includes(selectedCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Analytics & Insights</h1>
        <p className="text-muted-foreground">Track your performance and compare with the market</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRequests}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <ArrowUp className="h-3 w-3 text-green-500" />
              12% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Offers Made</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOffers}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <ArrowUp className="h-3 w-3 text-green-500" />
              8% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(conversionRate)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <Minus className="h-3 w-3 text-gray-500" />
              Same as last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Disbursed</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalDisbursed)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <ArrowUp className="h-3 w-3 text-green-500" />
              15% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Market Comparison */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle>Market Rate Comparison</CardTitle>
              <CardDescription>Compare your rates with other Kuwait banks</CardDescription>
            </div>
            <Select value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as ProductCategory)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {getCategoryLabel(cat).en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {/* Summary Stats */}
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">Your Rate</p>
              <p className="text-2xl font-bold" style={{ color: bank?.primaryColor }}>
                {formatPercentage(ourRate)}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">Market Average</p>
              <p className="text-2xl font-bold">{formatPercentage(marketAvg)}</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">{isLoan ? 'Best (Lowest)' : 'Best (Highest)'}</p>
              <p className="text-2xl font-bold text-green-600">{formatPercentage(bestRate)}</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">Your Position</p>
              <p className="text-2xl font-bold">#{ourPosition} of {categoryRates.length}</p>
            </div>
          </div>

          {/* Bank Comparison Table */}
          <div className="space-y-3">
            {categoryRates.map((item, index) => {
              const isUs = item.bank.id === bankId;
              const maxRate = Math.max(...categoryRates.map(r => r.rate || 0));
              const percentage = maxRate > 0 ? ((item.rate || 0) / maxRate) * 100 : 0;

              return (
                <div
                  key={item.bank.id}
                  className={`flex items-center gap-4 p-3 rounded-lg ${isUs ? 'bg-muted ring-2 ring-primary' : ''}`}
                >
                  <div className="w-8 text-center">
                    <span className={`font-bold ${index === 0 ? 'text-green-600' : ''}`}>#{index + 1}</span>
                  </div>
                  <div
                    className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: item.bank.primaryColor }}
                  >
                    {item.bank.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className={isUs ? 'font-semibold' : ''}>{item.bank.name}</span>
                      <span className={isUs ? 'font-bold' : 'font-medium'}>
                        {formatPercentage(item.rate || 0)}
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                  {isUs && <Badge style={{ backgroundColor: bank?.primaryColor }}>You</Badge>}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Product Category Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Category Performance</CardTitle>
            <CardDescription>Requests by product category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categories.map((category) => {
                const categoryRequests = productRequests.filter(r => r.productCategory === category);
                const categoryOffers = bankOffersList.filter(o => {
                  const request = productRequests.find(r => r.id === o.requestId);
                  return request?.productCategory === category;
                });
                const accepted = categoryOffers.filter(o => o.status === 'accepted').length;
                const total = productRequests.length || 1;
                const percentage = (categoryRequests.length / total) * 100;

                return (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{getCategoryLabel(category).en}</span>
                      <div className="flex items-center gap-4 text-sm">
                        <span>{categoryRequests.length} requests</span>
                        <span className="text-muted-foreground">{categoryOffers.length} offers</span>
                        <Badge variant="outline">{accepted} accepted</Badge>
                      </div>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Insights & Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle>Insights & Recommendations</CardTitle>
            <CardDescription>AI-powered suggestions to improve performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 rounded-lg border-l-4 border-green-500 bg-green-50">
                <h4 className="font-semibold text-green-800 mb-1">Strong Performance</h4>
                <p className="text-sm text-green-700">
                  Your personal loan rate is among the best in the market. Consider promoting it more actively.
                </p>
              </div>

              <div className="p-4 rounded-lg border-l-4 border-amber-500 bg-amber-50">
                <h4 className="font-semibold text-amber-800 mb-1">Opportunity</h4>
                <p className="text-sm text-amber-700">
                  Credit card requests are increasing. Consider launching a promotional campaign.
                </p>
              </div>

              <div className="p-4 rounded-lg border-l-4 border-blue-500 bg-blue-50">
                <h4 className="font-semibold text-blue-800 mb-1">Suggestion</h4>
                <p className="text-sm text-blue-700">
                  Improve your fixed deposit rate by 0.2% to match the market leader and attract more customers.
                </p>
              </div>

              <div className="p-4 rounded-lg border-l-4 border-purple-500 bg-purple-50">
                <h4 className="font-semibold text-purple-800 mb-1">Trend Alert</h4>
                <p className="text-sm text-purple-700">
                  Home loan inquiries have increased 25% this month. Prepare your sales team.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends (Mock) */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Performance Trends</CardTitle>
          <CardDescription>Key metrics over the past 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-8 md:grid-cols-3">
            {/* Requests Trend */}
            <div>
              <h4 className="font-medium mb-4">Requests Received</h4>
              <div className="space-y-2">
                {['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'].map((month, i) => {
                  const values = [45, 52, 48, 61, 58, 67];
                  const max = Math.max(...values);
                  return (
                    <div key={month} className="flex items-center gap-2">
                      <span className="w-8 text-sm text-muted-foreground">{month}</span>
                      <Progress value={(values[i] / max) * 100} className="h-4 flex-1" />
                      <span className="w-8 text-sm font-medium">{values[i]}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Offers Trend */}
            <div>
              <h4 className="font-medium mb-4">Offers Made</h4>
              <div className="space-y-2">
                {['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'].map((month, i) => {
                  const values = [32, 38, 35, 45, 42, 51];
                  const max = Math.max(...values);
                  return (
                    <div key={month} className="flex items-center gap-2">
                      <span className="w-8 text-sm text-muted-foreground">{month}</span>
                      <Progress value={(values[i] / max) * 100} className="h-4 flex-1" />
                      <span className="w-8 text-sm font-medium">{values[i]}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Conversion Trend */}
            <div>
              <h4 className="font-medium mb-4">Conversion Rate (%)</h4>
              <div className="space-y-2">
                {['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'].map((month, i) => {
                  const values = [28, 31, 29, 33, 35, 38];
                  const max = 50;
                  return (
                    <div key={month} className="flex items-center gap-2">
                      <span className="w-8 text-sm text-muted-foreground">{month}</span>
                      <Progress value={(values[i] / max) * 100} className="h-4 flex-1" />
                      <span className="w-8 text-sm font-medium">{values[i]}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
