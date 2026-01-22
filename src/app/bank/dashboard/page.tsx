"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  FileText,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Package,
  CheckCircle2,
  Clock,
  DollarSign,
  BarChart3,
} from "lucide-react";
import { formatCurrency, formatPercentage, formatDate } from "@/lib/utils";
import { productRequests, bankOffers, getCustomerById } from "@/lib/data/store";
import { getProductsByBank, getAllProducts } from "@/lib/data/products";
import { getBankById, kuwaitBanks } from "@/lib/data/banks";
import { ProductRequest, BankOffer, BankProduct } from "@/lib/types";

export default function BankDashboard() {
  const [bankId, setBankId] = useState<string>('nbk'); // Would come from session
  const [requests, setRequests] = useState<ProductRequest[]>([]);
  const [offers, setOffers] = useState<BankOffer[]>([]);
  const [products, setProducts] = useState<BankProduct[]>([]);
  const [marketProducts, setMarketProducts] = useState<BankProduct[]>([]);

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
    // Load data based on bankId
    const allRequests = productRequests.filter(r =>
      ['pending', 'reviewing', 'offers_received'].includes(r.status)
    );
    setRequests(allRequests);

    const bankOffersList = bankOffers.filter(o => o.bankId === bankId);
    setOffers(bankOffersList);

    const bankProducts = getProductsByBank(bankId);
    setProducts(bankProducts);

    const allProducts = getAllProducts();
    setMarketProducts(allProducts);
  }, [bankId]);

  // Calculate metrics
  const newRequests = requests.filter(r => !r.viewedByBanks.includes(bankId)).length;
  const pendingOffers = offers.filter(o => o.status === 'pending').length;
  const acceptedOffers = offers.filter(o => o.status === 'accepted').length;
  const conversionRate = offers.length > 0 ? (acceptedOffers / offers.length) * 100 : 0;

  // Calculate average rates for comparison
  const getAverageRate = (products: BankProduct[], type: 'loan' | 'deposit') => {
    const relevantProducts = products.filter(p =>
      type === 'loan'
        ? ['personal_loan', 'home_loan', 'car_loan'].includes(p.category)
        : p.category === 'fixed_deposit'
    );
    if (relevantProducts.length === 0) return 0;
    const rates = relevantProducts.map(p => type === 'loan' ? p.interestRate || 0 : p.depositRate || 0);
    return rates.reduce((a, b) => a + b, 0) / rates.length;
  };

  const ourLoanRate = getAverageRate(products, 'loan');
  const marketLoanRate = getAverageRate(marketProducts, 'loan');
  const ourDepositRate = getAverageRate(products, 'deposit');
  const marketDepositRate = getAverageRate(marketProducts, 'deposit');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome to {bank?.name} admin portal
          </p>
        </div>
        <Link href="/bank/requests">
          <Button style={{ backgroundColor: bank?.primaryColor }}>
            View All Requests
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </Link>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Requests</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{newRequests}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting your review
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Offers</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingOffers}</div>
            <p className="text-xs text-muted-foreground">
              Waiting for customer response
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
            <p className="text-xs text-muted-foreground">
              Of offers accepted
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
            <p className="text-xs text-muted-foreground">
              In your catalog
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Market Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Market Comparison</CardTitle>
            <CardDescription>Your rates vs market average</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Average Loan Rate</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold" style={{ color: bank?.primaryColor }}>
                    {formatPercentage(ourLoanRate)}
                  </span>
                  <span className="text-muted-foreground">vs</span>
                  <span className="font-medium">{formatPercentage(marketLoanRate)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Progress value={(ourLoanRate / marketLoanRate) * 100} className="h-2" />
                {ourLoanRate < marketLoanRate ? (
                  <Badge variant="success" className="flex items-center gap-1">
                    <TrendingDown className="h-3 w-3" /> Better
                  </Badge>
                ) : (
                  <Badge variant="warning" className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> Higher
                  </Badge>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Average Deposit Rate</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold" style={{ color: bank?.primaryColor }}>
                    {formatPercentage(ourDepositRate)}
                  </span>
                  <span className="text-muted-foreground">vs</span>
                  <span className="font-medium">{formatPercentage(marketDepositRate)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Progress value={(ourDepositRate / marketDepositRate) * 100} className="h-2" />
                {ourDepositRate > marketDepositRate ? (
                  <Badge variant="success" className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> Better
                  </Badge>
                ) : (
                  <Badge variant="warning" className="flex items-center gap-1">
                    <TrendingDown className="h-3 w-3" /> Lower
                  </Badge>
                )}
              </div>
            </div>

            <Link href="/bank/analytics">
              <Button variant="outline" className="w-full">
                View Full Analytics
                <BarChart3 className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Requests</CardTitle>
              <CardDescription>Latest customer inquiries</CardDescription>
            </div>
            <Link href="/bank/requests">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No pending requests</p>
                </div>
              ) : (
                requests.slice(0, 4).map((request) => {
                  const customer = getCustomerById(request.customerId);
                  const hasOffer = offers.some(o => o.requestId === request.id);
                  return (
                    <div
                      key={request.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-2 w-2 rounded-full ${!request.viewedByBanks.includes(bankId) ? 'bg-green-500' : 'bg-gray-300'}`} />
                        <div>
                          <p className="font-medium">{customer?.name}</p>
                          <p className="text-sm text-muted-foreground capitalize">
                            {request.productCategory.replace('_', ' ')}
                            {request.requestedAmount && ` - ${formatCurrency(request.requestedAmount)}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {hasOffer ? (
                          <Badge variant="secondary">Offer Sent</Badge>
                        ) : (
                          <Badge variant="outline">New</Badge>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Offer Status */}
        <Card>
          <CardHeader>
            <CardTitle>Offer Status</CardTitle>
            <CardDescription>Your submitted offers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  <span>Pending</span>
                </div>
                <span className="font-bold">{offers.filter(o => o.status === 'pending').length}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span>Accepted</span>
                </div>
                <span className="font-bold">{offers.filter(o => o.status === 'accepted').length}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-blue-500" />
                  <span>Total Value</span>
                </div>
                <span className="font-bold">
                  {formatCurrency(offers.reduce((sum, o) => sum + o.offeredAmount, 0))}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
            <CardDescription>Most requested categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['personal_loan', 'credit_card', 'fixed_deposit'].map((category) => {
                const count = requests.filter(r => r.productCategory === category).length;
                const total = requests.length || 1;
                return (
                  <div key={category}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="capitalize">{category.replace('_', ' ')}</span>
                      <span>{count} requests</span>
                    </div>
                    <Progress value={(count / total) * 100} className="h-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Competitor Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Competitor Rates</CardTitle>
            <CardDescription>Personal loan rates comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {kuwaitBanks.slice(0, 5).map((b) => {
                const bankProducts = getProductsByBank(b.id);
                const loanRate = getAverageRate(bankProducts, 'loan');
                const isUs = b.id === bankId;
                return (
                  <div
                    key={b.id}
                    className={`flex items-center justify-between p-2 rounded ${isUs ? 'bg-muted' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="h-6 w-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: b.primaryColor }}
                      >
                        {b.name.charAt(0)}
                      </div>
                      <span className={isUs ? 'font-semibold' : ''}>{b.name}</span>
                    </div>
                    <span className={isUs ? 'font-bold' : ''}>
                      {formatPercentage(loanRate)}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
