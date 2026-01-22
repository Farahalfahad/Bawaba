"use client";

import { useState, useEffect } from "react";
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
  Package,
  Plus,
  Edit,
  Star,
  Check,
  TrendingUp,
  TrendingDown,
  Sparkles,
} from "lucide-react";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { getProductsByBank, getAllProducts, getCategoryLabel, bankProducts } from "@/lib/data/products";
import { getBankById, kuwaitBanks } from "@/lib/data/banks";
import { BankProduct, ProductCategory } from "@/lib/types";

const categories: ProductCategory[] = [
  'personal_loan',
  'credit_card',
  'home_loan',
  'car_loan',
  'fixed_deposit',
];

export default function BankProductsPage() {
  const [bankId, setBankId] = useState<string>('nbk');
  const [products, setProducts] = useState<BankProduct[]>([]);
  const [allProducts, setAllProducts] = useState<BankProduct[]>([]);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<BankProduct | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showPromotionDialog, setShowPromotionDialog] = useState(false);
  const [updateSaved, setUpdateSaved] = useState(false);

  // Edit form state
  const [editRate, setEditRate] = useState<string>("");
  const [editMinAmount, setEditMinAmount] = useState<string>("");
  const [editMaxAmount, setEditMaxAmount] = useState<string>("");
  const [editProcessingFee, setEditProcessingFee] = useState<string>("");
  const [editPromotionText, setEditPromotionText] = useState<string>("");
  const [editIsPromoted, setEditIsPromoted] = useState<boolean>(false);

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
    const bankProducts = getProductsByBank(bankId);
    setProducts(bankProducts);
    setAllProducts(getAllProducts());
  }, [bankId]);

  const getFilteredProducts = () => {
    if (activeTab === 'all') return products;
    if (activeTab === 'promoted') return products.filter(p => p.isPromoted);
    return products.filter(p => p.category === activeTab);
  };

  const getCategoryStats = (category: ProductCategory) => {
    const categoryProducts = allProducts.filter(p => p.category === category);
    const ourProducts = products.filter(p => p.category === category);

    if (categoryProducts.length === 0 || ourProducts.length === 0) {
      return { ourRate: 0, marketAvg: 0, position: 'N/A' };
    }

    const isLoan = ['personal_loan', 'home_loan', 'car_loan', 'business_loan'].includes(category);
    const rateField = isLoan ? 'interestRate' : (category === 'fixed_deposit' ? 'depositRate' : 'annualFee');

    const ourRate = ourProducts.reduce((sum, p) => sum + ((p as Record<string, unknown>)[rateField] as number || 0), 0) / ourProducts.length;
    const marketAvg = categoryProducts.reduce((sum, p) => sum + ((p as Record<string, unknown>)[rateField] as number || 0), 0) / categoryProducts.length;

    // Rank among banks
    const bankRates = kuwaitBanks.map(b => {
      const bProducts = allProducts.filter(p => p.bankId === b.id && p.category === category);
      if (bProducts.length === 0) return { bankId: b.id, rate: 999 };
      const avgRate = bProducts.reduce((sum, p) => sum + ((p as Record<string, unknown>)[rateField] as number || 0), 0) / bProducts.length;
      return { bankId: b.id, rate: avgRate };
    }).sort((a, b) => isLoan ? a.rate - b.rate : b.rate - a.rate);

    const position = bankRates.findIndex(b => b.bankId === bankId) + 1;

    return { ourRate, marketAvg, position };
  };

  const handleEditProduct = (product: BankProduct) => {
    setSelectedProduct(product);
    setEditRate((product.interestRate || product.depositRate || product.annualFee || 0).toString());
    setEditMinAmount((product.minAmount || product.minDeposit || 0).toString());
    setEditMaxAmount((product.maxAmount || 0).toString());
    setEditProcessingFee((product.processingFee || 0).toString());
    setEditIsPromoted(product.isPromoted);
    setEditPromotionText(product.promotionText || '');
    setShowEditDialog(true);
    setUpdateSaved(false);
  };

  const saveProductUpdate = () => {
    setUpdateSaved(true);
    setTimeout(() => {
      setShowEditDialog(false);
      setSelectedProduct(null);
    }, 1500);
  };

  const renderProductCard = (product: BankProduct) => {
    const categoryLabel = getCategoryLabel(product.category);
    const isLoan = ['personal_loan', 'home_loan', 'car_loan', 'business_loan'].includes(product.category);
    const rate = product.interestRate || product.depositRate || 0;

    return (
      <Card key={product.id}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg">{product.name}</CardTitle>
              <CardDescription>{categoryLabel.en}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {product.isPromoted && (
                <Badge variant="warning" className="flex items-center gap-1">
                  <Star className="h-3 w-3" /> Promoted
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {rate > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {isLoan ? 'Interest Rate' : 'Deposit Rate'}
                </span>
                <span className="font-semibold">{formatPercentage(rate)} p.a.</span>
              </div>
            )}
            {product.annualFee !== undefined && product.category === 'credit_card' && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Annual Fee</span>
                <span className="font-semibold">{formatCurrency(product.annualFee)}</span>
              </div>
            )}
            {product.minAmount !== undefined && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Min Amount</span>
                <span className="font-medium">{formatCurrency(product.minAmount)}</span>
              </div>
            )}
            {product.maxAmount !== undefined && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Max Amount</span>
                <span className="font-medium">{formatCurrency(product.maxAmount)}</span>
              </div>
            )}
            {product.processingFee !== undefined && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Processing Fee</span>
                <span className="font-medium">{formatPercentage(product.processingFee)}</span>
              </div>
            )}
          </div>

          {product.promotionText && (
            <div className="mt-4 p-3 rounded-lg bg-yellow-50 border border-yellow-200">
              <p className="text-sm text-yellow-800 flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                {product.promotionText}
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => handleEditProduct(product)}
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Product
          </Button>
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Product Catalog</h1>
          <p className="text-muted-foreground">Manage your banking products and promotions</p>
        </div>
        <Button style={{ backgroundColor: bank?.primaryColor }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Category Overview */}
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        {categories.map((category) => {
          const categoryLabel = getCategoryLabel(category);
          const stats = getCategoryStats(category);
          const count = products.filter(p => p.category === category).length;
          const isLoan = ['personal_loan', 'home_loan', 'car_loan'].includes(category);

          return (
            <Card key={category} className="cursor-pointer hover:shadow-md" onClick={() => setActiveTab(category)}>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium">{categoryLabel.en}</p>
                  <Badge variant="outline">{count}</Badge>
                </div>
                {stats.ourRate > 0 && (
                  <>
                    <p className="text-2xl font-bold">{formatPercentage(stats.ourRate)}</p>
                    <div className="flex items-center gap-1 text-xs mt-1">
                      {(isLoan && stats.ourRate < stats.marketAvg) || (!isLoan && stats.ourRate > stats.marketAvg) ? (
                        <>
                          <TrendingUp className="h-3 w-3 text-green-500" />
                          <span className="text-green-600">#{stats.position} in market</span>
                        </>
                      ) : (
                        <>
                          <TrendingDown className="h-3 w-3 text-amber-500" />
                          <span className="text-amber-600">#{stats.position} in market</span>
                        </>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Products List */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap h-auto gap-2">
          <TabsTrigger value="all">All Products</TabsTrigger>
          <TabsTrigger value="promoted">
            <Star className="h-4 w-4 mr-1" /> Promoted
          </TabsTrigger>
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {getCategoryLabel(cat).en}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {getFilteredProducts().length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No products in this category</p>
                <p className="text-sm">Add a new product to get started</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getFilteredProducts().map(renderProductCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-lg">
          {updateSaved ? (
            <div className="py-8 text-center">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Changes Saved!</h3>
              <p className="text-muted-foreground">
                Your product has been updated.
              </p>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Edit Product</DialogTitle>
                <DialogDescription>
                  Update product details and rates
                </DialogDescription>
              </DialogHeader>

              {selectedProduct && (
                <div className="space-y-4 py-4">
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="font-medium">{selectedProduct.name}</p>
                    <p className="text-sm text-muted-foreground">{getCategoryLabel(selectedProduct.category).en}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="rate">
                        {['personal_loan', 'home_loan', 'car_loan'].includes(selectedProduct.category)
                          ? 'Interest Rate (%)'
                          : selectedProduct.category === 'fixed_deposit'
                            ? 'Deposit Rate (%)'
                            : 'Annual Fee (KWD)'}
                      </Label>
                      <Input
                        id="rate"
                        type="number"
                        step="0.01"
                        value={editRate}
                        onChange={(e) => setEditRate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="processingFee">Processing Fee (%)</Label>
                      <Input
                        id="processingFee"
                        type="number"
                        step="0.1"
                        value={editProcessingFee}
                        onChange={(e) => setEditProcessingFee(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="minAmount">Min Amount (KWD)</Label>
                      <Input
                        id="minAmount"
                        type="number"
                        value={editMinAmount}
                        onChange={(e) => setEditMinAmount(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxAmount">Max Amount (KWD)</Label>
                      <Input
                        id="maxAmount"
                        type="number"
                        value={editMaxAmount}
                        onChange={(e) => setEditMaxAmount(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="promoted">Promote this product</Label>
                      <Button
                        variant={editIsPromoted ? "default" : "outline"}
                        size="sm"
                        onClick={() => setEditIsPromoted(!editIsPromoted)}
                      >
                        <Star className={`h-4 w-4 mr-1 ${editIsPromoted ? 'fill-current' : ''}`} />
                        {editIsPromoted ? 'Promoted' : 'Not Promoted'}
                      </Button>
                    </div>

                    {editIsPromoted && (
                      <div className="space-y-2">
                        <Label htmlFor="promotionText">Promotion Text</Label>
                        <Input
                          id="promotionText"
                          placeholder="e.g., Special rate for new customers!"
                          value={editPromotionText}
                          onChange={(e) => setEditPromotionText(e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={saveProductUpdate} style={{ backgroundColor: bank?.primaryColor }}>
                  Save Changes
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
