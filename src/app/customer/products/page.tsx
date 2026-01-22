"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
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
  CreditCard,
  PiggyBank,
  Home,
  Car,
  Briefcase,
  Search,
  Filter,
  Star,
  Check,
  ArrowRight,
} from "lucide-react";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { getAllProducts, getProductsByCategory, getCategoryLabel } from "@/lib/data/products";
import { getBankById, kuwaitBanks } from "@/lib/data/banks";
import { BankProduct, ProductCategory } from "@/lib/types";

const categories: { id: ProductCategory; label: string; icon: React.ElementType }[] = [
  { id: 'personal_loan', label: 'Personal Loans', icon: Briefcase },
  { id: 'credit_card', label: 'Credit Cards', icon: CreditCard },
  { id: 'home_loan', label: 'Home Loans', icon: Home },
  { id: 'car_loan', label: 'Car Loans', icon: Car },
  { id: 'fixed_deposit', label: 'Fixed Deposits', icon: PiggyBank },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'all'>('all');
  const [products, setProducts] = useState<BankProduct[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<BankProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBank, setSelectedBank] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<BankProduct | null>(null);
  const [showRequestDialog, setShowRequestDialog] = useState(false);
  const [requestAmount, setRequestAmount] = useState("");
  const [requestTenure, setRequestTenure] = useState("");
  const [requestPurpose, setRequestPurpose] = useState("");
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  useEffect(() => {
    const category = searchParams.get("category") as ProductCategory | null;
    if (category) {
      setActiveCategory(category);
    }
  }, [searchParams]);

  useEffect(() => {
    const allProducts = getAllProducts();
    setProducts(allProducts);
  }, []);

  useEffect(() => {
    let filtered = products;

    // Filter by category
    if (activeCategory !== 'all') {
      filtered = filtered.filter(p => p.category === activeCategory);
    }

    // Filter by bank
    if (selectedBank !== 'all') {
      filtered = filtered.filter(p => p.bankId === selectedBank);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        getBankById(p.bankId)?.name.toLowerCase().includes(query)
      );
    }

    // Sort: promoted first, then by interest rate
    filtered.sort((a, b) => {
      if (a.isPromoted && !b.isPromoted) return -1;
      if (!a.isPromoted && b.isPromoted) return 1;
      return (a.interestRate || a.depositRate || 0) - (b.interestRate || b.depositRate || 0);
    });

    setFilteredProducts(filtered);
  }, [products, activeCategory, selectedBank, searchQuery]);

  const handleRequestProduct = (product: BankProduct) => {
    setSelectedProduct(product);
    setShowRequestDialog(true);
    setRequestAmount("");
    setRequestTenure("");
    setRequestPurpose("");
    setRequestSubmitted(false);
  };

  const submitRequest = () => {
    // In a real app, this would submit to an API
    setRequestSubmitted(true);
    setTimeout(() => {
      setShowRequestDialog(false);
      setSelectedProduct(null);
    }, 2000);
  };

  const renderProductCard = (product: BankProduct) => {
    const bank = getBankById(product.bankId);

    return (
      <Card key={product.id} className="flex flex-col h-full">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className="h-12 w-12 rounded-full flex items-center justify-center text-white font-bold text-xs"
                style={{ backgroundColor: bank?.primaryColor || '#666' }}
              >
                {bank?.name.split(' ').map(w => w[0]).join('').slice(0, 3)}
              </div>
              <div>
                <CardTitle className="text-lg">{product.name}</CardTitle>
                <CardDescription>{bank?.name}</CardDescription>
              </div>
            </div>
            {product.isPromoted && (
              <Badge variant="warning" className="flex items-center gap-1">
                <Star className="h-3 w-3" /> Promoted
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1">
          <p className="text-sm text-muted-foreground mb-4">{product.description}</p>

          {/* Key metrics */}
          <div className="space-y-2 mb-4">
            {product.interestRate !== undefined && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Interest Rate</span>
                <span className="font-semibold">{formatPercentage(product.interestRate)} p.a.</span>
              </div>
            )}
            {product.depositRate !== undefined && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Deposit Rate</span>
                <span className="font-semibold text-green-600">{formatPercentage(product.depositRate)} p.a.</span>
              </div>
            )}
            {product.minAmount !== undefined && product.maxAmount !== undefined && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Amount Range</span>
                <span className="font-medium">
                  {formatCurrency(product.minAmount)} - {formatCurrency(product.maxAmount)}
                </span>
              </div>
            )}
            {product.minDeposit !== undefined && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Minimum Deposit</span>
                <span className="font-medium">{formatCurrency(product.minDeposit)}</span>
              </div>
            )}
            {product.annualFee !== undefined && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Annual Fee</span>
                <span className="font-medium">{formatCurrency(product.annualFee)}</span>
              </div>
            )}
            {product.cashbackRate !== undefined && product.cashbackRate > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Cashback</span>
                <span className="font-medium">{formatPercentage(product.cashbackRate)}</span>
              </div>
            )}
          </div>

          {/* Features */}
          <div className="space-y-1">
            {product.features.slice(0, 3).map((feature, idx) => (
              <div key={idx} className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-green-600" />
                <span>{feature}</span>
              </div>
            ))}
          </div>

          {/* Promotion text */}
          {product.promotionText && (
            <div className="mt-4 p-3 rounded-lg bg-yellow-50 border border-yellow-200">
              <p className="text-sm text-yellow-800">{product.promotionText}</p>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={() => handleRequestProduct(product)}>
            Request This Product
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Explore Products</h1>
        <p className="text-muted-foreground">Compare and apply for banking products from all Kuwait banks</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={selectedBank} onValueChange={setSelectedBank}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Banks" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Banks</SelectItem>
                {kuwaitBanks.map((bank) => (
                  <SelectItem key={bank.id} value={bank.id}>
                    {bank.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Category Tabs */}
      <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as ProductCategory | 'all')}>
        <TabsList className="flex flex-wrap h-auto gap-2">
          <TabsTrigger value="all" className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            All Products
          </TabsTrigger>
          {categories.map((cat) => (
            <TabsTrigger key={cat.id} value={cat.id} className="flex items-center gap-2">
              <cat.icon className="h-4 w-4" />
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeCategory} className="mt-6">
          {filteredProducts.length === 0 ? (
            <Card className="py-12">
              <CardContent className="text-center text-muted-foreground">
                <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No products found</p>
                <p className="text-sm">Try adjusting your filters or search query</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map(renderProductCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Request Dialog */}
      <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
        <DialogContent className="sm:max-w-md">
          {requestSubmitted ? (
            <div className="py-8 text-center">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Request Submitted!</h3>
              <p className="text-muted-foreground">
                Banks will review your request and send you personalized offers.
              </p>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Request Product</DialogTitle>
                <DialogDescription>
                  Submit your details and receive personalized offers from banks.
                </DialogDescription>
              </DialogHeader>
              {selectedProduct && (
                <div className="space-y-4 py-4">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                    <div
                      className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold text-xs"
                      style={{ backgroundColor: getBankById(selectedProduct.bankId)?.primaryColor || '#666' }}
                    >
                      {getBankById(selectedProduct.bankId)?.name.split(' ').map(w => w[0]).join('').slice(0, 3)}
                    </div>
                    <div>
                      <p className="font-medium">{selectedProduct.name}</p>
                      <p className="text-sm text-muted-foreground">{getBankById(selectedProduct.bankId)?.name}</p>
                    </div>
                  </div>

                  {(selectedProduct.category === 'personal_loan' ||
                    selectedProduct.category === 'home_loan' ||
                    selectedProduct.category === 'car_loan') && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="amount">Requested Amount (KWD)</Label>
                        <Input
                          id="amount"
                          type="number"
                          placeholder={`${selectedProduct.minAmount} - ${selectedProduct.maxAmount}`}
                          value={requestAmount}
                          onChange={(e) => setRequestAmount(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tenure">Tenure (months)</Label>
                        <Select value={requestTenure} onValueChange={setRequestTenure}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select tenure" />
                          </SelectTrigger>
                          <SelectContent>
                            {[12, 24, 36, 48, 60].map((months) => (
                              <SelectItem key={months} value={months.toString()}>
                                {months} months ({months / 12} year{months > 12 ? 's' : ''})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="purpose">Purpose</Label>
                        <Input
                          id="purpose"
                          placeholder="e.g., Home renovation, Car purchase"
                          value={requestPurpose}
                          onChange={(e) => setRequestPurpose(e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  <div className="p-3 rounded-lg bg-blue-50 text-sm text-blue-800">
                    <p>Your request will be sent to multiple banks for competitive offers.</p>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowRequestDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={submitRequest}>Submit Request</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>}>
      <ProductsContent />
    </Suspense>
  );
}
