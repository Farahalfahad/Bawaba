"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  Users,
  Search,
  Filter,
  Eye,
  Send,
  Check,
  FileText,
  Clock,
  Building2,
  Briefcase,
} from "lucide-react";
import { formatCurrency, formatDate, formatPercentage, calculateMonthlyPayment } from "@/lib/utils";
import { productRequests, bankOffers, getCustomerById } from "@/lib/data/store";
import { getProductsByBank, getCategoryLabel } from "@/lib/data/products";
import { getBankById } from "@/lib/data/banks";
import { ProductRequest, BankOffer, BankProduct } from "@/lib/types";

export default function BankRequestsPage() {
  const [bankId, setBankId] = useState<string>('nbk');
  const [requests, setRequests] = useState<ProductRequest[]>([]);
  const [offers, setOffers] = useState<BankOffer[]>([]);
  const [products, setProducts] = useState<BankProduct[]>([]);
  const [activeTab, setActiveTab] = useState<string>("new");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const [selectedRequest, setSelectedRequest] = useState<ProductRequest | null>(null);
  const [showOfferDialog, setShowOfferDialog] = useState(false);
  const [offerSubmitted, setOfferSubmitted] = useState(false);

  // Offer form state
  const [offerProduct, setOfferProduct] = useState<string>("");
  const [offerAmount, setOfferAmount] = useState<string>("");
  const [offerRate, setOfferRate] = useState<string>("");
  const [offerTenure, setOfferTenure] = useState<string>("");
  const [offerProcessingFee, setOfferProcessingFee] = useState<string>("");
  const [offerSpecialTerms, setOfferSpecialTerms] = useState<string>("");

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
    // Load all active requests
    const allRequests = productRequests.filter(r =>
      ['pending', 'reviewing', 'offers_received'].includes(r.status)
    );
    setRequests(allRequests);

    // Load offers made by this bank
    const bankOffersList = bankOffers.filter(o => o.bankId === bankId);
    setOffers(bankOffersList);

    // Load bank's products
    const bankProducts = getProductsByBank(bankId);
    setProducts(bankProducts);
  }, [bankId]);

  // Filter requests
  const getFilteredRequests = () => {
    let filtered = requests;

    // Filter by tab
    if (activeTab === 'new') {
      filtered = filtered.filter(r => !r.viewedByBanks.includes(bankId));
    } else if (activeTab === 'viewed') {
      filtered = filtered.filter(r => r.viewedByBanks.includes(bankId) && !offers.some(o => o.requestId === r.id));
    } else if (activeTab === 'offered') {
      filtered = filtered.filter(r => offers.some(o => o.requestId === r.id));
    }

    // Filter by search
    if (searchQuery) {
      filtered = filtered.filter(r => {
        const customer = getCustomerById(r.customerId);
        return customer?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
               r.productCategory.includes(searchQuery.toLowerCase());
      });
    }

    // Filter by category
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(r => r.productCategory === categoryFilter);
    }

    return filtered;
  };

  const handleViewRequest = (request: ProductRequest) => {
    setSelectedRequest(request);
    // Mark as viewed - in real app this would be an API call
    if (!request.viewedByBanks.includes(bankId)) {
      request.viewedByBanks.push(bankId);
    }
  };

  const handleMakeOffer = () => {
    if (!selectedRequest) return;
    setShowOfferDialog(true);
    setOfferSubmitted(false);

    // Pre-fill with reasonable defaults based on request
    if (selectedRequest.requestedAmount) {
      setOfferAmount(selectedRequest.requestedAmount.toString());
    }
    if (selectedRequest.requestedTenure) {
      setOfferTenure(selectedRequest.requestedTenure.toString());
    }

    // Find matching product
    const matchingProducts = products.filter(p => p.category === selectedRequest.productCategory);
    if (matchingProducts.length > 0) {
      setOfferProduct(matchingProducts[0].id);
      setOfferRate(matchingProducts[0].interestRate?.toString() || '');
      setOfferProcessingFee(matchingProducts[0].processingFee?.toString() || '1');
    }
  };

  const calculateOffer = () => {
    const amount = parseFloat(offerAmount) || 0;
    const rate = parseFloat(offerRate) || 0;
    const tenure = parseInt(offerTenure) || 12;
    const processingFee = (parseFloat(offerProcessingFee) || 0) * amount / 100;

    const monthlyPayment = calculateMonthlyPayment(amount, rate, tenure);
    const totalRepayment = monthlyPayment * tenure;

    return { monthlyPayment, totalRepayment, processingFee };
  };

  const submitOffer = () => {
    setOfferSubmitted(true);
    setTimeout(() => {
      setShowOfferDialog(false);
      setSelectedRequest(null);
      // Reset form
      setOfferProduct('');
      setOfferAmount('');
      setOfferRate('');
      setOfferTenure('');
      setOfferProcessingFee('');
      setOfferSpecialTerms('');
    }, 2000);
  };

  const renderRequestCard = (request: ProductRequest) => {
    const customer = getCustomerById(request.customerId);
    const categoryLabel = getCategoryLabel(request.productCategory);
    const hasOffer = offers.some(o => o.requestId === request.id);
    const isNew = !request.viewedByBanks.includes(bankId);

    return (
      <Card key={request.id} className="hover:shadow-md transition-shadow">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                isNew ? 'bg-green-100 text-green-600' : 'bg-muted text-muted-foreground'
              }`}>
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold">{customer?.name}</p>
                <p className="text-sm text-muted-foreground">{customer?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isNew && <Badge variant="success">New</Badge>}
              {hasOffer && <Badge variant="secondary">Offer Sent</Badge>}
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Product Type</span>
              <span className="font-medium">{categoryLabel.en}</span>
            </div>
            {request.requestedAmount && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">{formatCurrency(request.requestedAmount)}</span>
              </div>
            )}
            {request.requestedTenure && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tenure</span>
                <span className="font-medium">{request.requestedTenure} months</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Monthly Income</span>
              <span className="font-medium">{formatCurrency(request.monthlyIncome)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Employment</span>
              <span className="font-medium capitalize">{request.employmentStatus.replace('_', ' ')}</span>
            </div>
          </div>

          {request.purpose && (
            <div className="p-3 rounded-lg bg-muted mb-4">
              <p className="text-sm"><strong>Purpose:</strong> {request.purpose}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t">
            <span className="text-xs text-muted-foreground">
              Submitted {formatDate(request.createdAt)}
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => handleViewRequest(request)}>
                <Eye className="h-4 w-4 mr-1" /> View
              </Button>
              {!hasOffer && (
                <Button
                  size="sm"
                  style={{ backgroundColor: bank?.primaryColor }}
                  onClick={() => {
                    handleViewRequest(request);
                    setTimeout(handleMakeOffer, 100);
                  }}
                >
                  <Send className="h-4 w-4 mr-1" /> Make Offer
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const { monthlyPayment, totalRepayment, processingFee } = calculateOffer();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Customer Requests</h1>
        <p className="text-muted-foreground">View and respond to product requests from customers</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by customer name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="personal_loan">Personal Loans</SelectItem>
                <SelectItem value="credit_card">Credit Cards</SelectItem>
                <SelectItem value="home_loan">Home Loans</SelectItem>
                <SelectItem value="car_loan">Car Loans</SelectItem>
                <SelectItem value="fixed_deposit">Fixed Deposits</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="new" className="flex items-center gap-2">
            New
            {requests.filter(r => !r.viewedByBanks.includes(bankId)).length > 0 && (
              <Badge variant="secondary">
                {requests.filter(r => !r.viewedByBanks.includes(bankId)).length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="viewed">Viewed</TabsTrigger>
          <TabsTrigger value="offered">Offered</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {getFilteredRequests().length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No requests found</p>
                <p className="text-sm">Check back later for new customer requests</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getFilteredRequests().map(renderRequestCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Offer Dialog */}
      <Dialog open={showOfferDialog} onOpenChange={setShowOfferDialog}>
        <DialogContent className="sm:max-w-xl">
          {offerSubmitted ? (
            <div className="py-8 text-center">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Offer Submitted!</h3>
              <p className="text-muted-foreground">
                The customer will be notified about your offer.
              </p>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Make an Offer</DialogTitle>
                <DialogDescription>
                  Create a personalized offer for this customer
                </DialogDescription>
              </DialogHeader>

              {selectedRequest && (
                <div className="space-y-4 py-4">
                  {/* Customer Info */}
                  <div className="p-3 rounded-lg bg-muted">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{getCustomerById(selectedRequest.customerId)?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {getCategoryLabel(selectedRequest.productCategory).en}
                          {selectedRequest.requestedAmount && ` - ${formatCurrency(selectedRequest.requestedAmount)}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Product Selection */}
                  <div className="space-y-2">
                    <Label>Select Product</Label>
                    <Select value={offerProduct} onValueChange={setOfferProduct}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products
                          .filter(p => p.category === selectedRequest.productCategory)
                          .map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Offer Details */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount (KWD)</Label>
                      <Input
                        id="amount"
                        type="number"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="rate">Interest Rate (%)</Label>
                      <Input
                        id="rate"
                        type="number"
                        step="0.01"
                        value={offerRate}
                        onChange={(e) => setOfferRate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tenure">Tenure (months)</Label>
                      <Select value={offerTenure} onValueChange={setOfferTenure}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {[12, 24, 36, 48, 60].map(m => (
                            <SelectItem key={m} value={m.toString()}>{m} months</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fee">Processing Fee (%)</Label>
                      <Input
                        id="fee"
                        type="number"
                        step="0.1"
                        value={offerProcessingFee}
                        onChange={(e) => setOfferProcessingFee(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="terms">Special Terms (optional)</Label>
                    <Input
                      id="terms"
                      placeholder="e.g., Exclusive rate for new customers"
                      value={offerSpecialTerms}
                      onChange={(e) => setOfferSpecialTerms(e.target.value)}
                    />
                  </div>

                  {/* Calculated Values */}
                  {offerAmount && offerRate && offerTenure && (
                    <div className="p-4 rounded-lg border bg-muted/50">
                      <h4 className="font-medium mb-3">Offer Summary</h4>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Monthly Payment</p>
                          <p className="font-semibold text-lg">{formatCurrency(monthlyPayment)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Processing Fee</p>
                          <p className="font-semibold">{formatCurrency(processingFee)}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-muted-foreground">Total Repayment</p>
                          <p className="font-semibold text-lg">{formatCurrency(totalRepayment)}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowOfferDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={submitOffer}
                  disabled={!offerProduct || !offerAmount || !offerRate || !offerTenure}
                  style={{ backgroundColor: bank?.primaryColor }}
                >
                  Submit Offer
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
