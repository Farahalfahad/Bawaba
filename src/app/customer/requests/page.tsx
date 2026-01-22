"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Plus,
  ArrowRight,
  Check,
  Star,
} from "lucide-react";
import { formatCurrency, formatDate, formatPercentage } from "@/lib/utils";
import { productRequests, bankOffers, getOffersByRequest } from "@/lib/data/store";
import { getCategoryLabel } from "@/lib/data/products";
import { getBankById } from "@/lib/data/banks";
import { ProductRequest, BankOffer, RequestStatus } from "@/lib/types";

const statusConfig: Record<RequestStatus, { icon: React.ElementType; color: string; label: string }> = {
  pending: { icon: Clock, color: 'text-yellow-600 bg-yellow-100', label: 'Pending' },
  reviewing: { icon: Eye, color: 'text-blue-600 bg-blue-100', label: 'Under Review' },
  offers_received: { icon: FileText, color: 'text-green-600 bg-green-100', label: 'Offers Received' },
  accepted: { icon: CheckCircle2, color: 'text-green-600 bg-green-100', label: 'Accepted' },
  rejected: { icon: XCircle, color: 'text-red-600 bg-red-100', label: 'Rejected' },
  expired: { icon: Clock, color: 'text-gray-600 bg-gray-100', label: 'Expired' },
  completed: { icon: CheckCircle2, color: 'text-green-600 bg-green-100', label: 'Completed' },
};

export default function RequestsPage() {
  const [requests, setRequests] = useState<ProductRequest[]>([]);
  const [offers, setOffers] = useState<Record<string, BankOffer[]>>({});
  const [activeTab, setActiveTab] = useState<string>("active");
  const [selectedRequest, setSelectedRequest] = useState<ProductRequest | null>(null);
  const [showOffersDialog, setShowOffersDialog] = useState(false);
  const [acceptedOffer, setAcceptedOffer] = useState<string | null>(null);

  useEffect(() => {
    // Load requests for the logged-in user
    const customerRequests = productRequests.filter(r => r.customerId === 'cust-1');
    setRequests(customerRequests);

    // Load offers for each request
    const offersByRequest: Record<string, BankOffer[]> = {};
    customerRequests.forEach(request => {
      offersByRequest[request.id] = bankOffers.filter(o => o.requestId === request.id);
    });
    setOffers(offersByRequest);
  }, []);

  const activeRequests = requests.filter(r =>
    ['pending', 'reviewing', 'offers_received'].includes(r.status)
  );
  const completedRequests = requests.filter(r =>
    ['accepted', 'completed'].includes(r.status)
  );
  const expiredRequests = requests.filter(r =>
    ['rejected', 'expired'].includes(r.status)
  );

  const getFilteredRequests = () => {
    switch (activeTab) {
      case 'active':
        return activeRequests;
      case 'completed':
        return completedRequests;
      case 'expired':
        return expiredRequests;
      default:
        return requests;
    }
  };

  const handleViewOffers = (request: ProductRequest) => {
    setSelectedRequest(request);
    setShowOffersDialog(true);
    setAcceptedOffer(null);
  };

  const handleAcceptOffer = (offerId: string) => {
    setAcceptedOffer(offerId);
    // In a real app, this would make an API call
    setTimeout(() => {
      setShowOffersDialog(false);
      setSelectedRequest(null);
    }, 2000);
  };

  const renderRequestCard = (request: ProductRequest) => {
    const status = statusConfig[request.status];
    const StatusIcon = status.icon;
    const requestOffers = offers[request.id] || [];
    const categoryLabel = getCategoryLabel(request.productCategory);

    return (
      <Card key={request.id}>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-full flex items-center justify-center ${status.color}`}>
                <StatusIcon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">{categoryLabel.en}</h3>
                <p className="text-sm text-muted-foreground">
                  Submitted {formatDate(request.createdAt)}
                </p>
              </div>
            </div>
            <Badge variant={
              request.status === 'offers_received' ? 'success' :
              request.status === 'pending' || request.status === 'reviewing' ? 'warning' :
              request.status === 'rejected' || request.status === 'expired' ? 'destructive' :
              'secondary'
            }>
              {status.label}
            </Badge>
          </div>

          <div className="space-y-2 mb-4">
            {request.requestedAmount && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Requested Amount</span>
                <span className="font-medium">{formatCurrency(request.requestedAmount)}</span>
              </div>
            )}
            {request.requestedTenure && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tenure</span>
                <span className="font-medium">{request.requestedTenure} months</span>
              </div>
            )}
            {request.purpose && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Purpose</span>
                <span className="font-medium">{request.purpose}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Viewed by Banks</span>
              <span className="font-medium">{request.viewedByBanks.length} banks</span>
            </div>
          </div>

          {requestOffers.length > 0 && (
            <div className="p-3 rounded-lg bg-green-50 border border-green-200 mb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-green-800">
                    {requestOffers.length} offer{requestOffers.length !== 1 ? 's' : ''} received
                  </span>
                </div>
                <Button size="sm" onClick={() => handleViewOffers(request)}>
                  View Offers
                </Button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t">
            <span className="text-xs text-muted-foreground">
              Expires {formatDate(request.expiresAt)}
            </span>
            {request.status === 'pending' && (
              <Button size="sm" variant="outline">
                Edit Request
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Requests</h1>
          <p className="text-muted-foreground">Track your product applications and offers</p>
        </div>
        <Link href="/customer/products">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Request
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Requests</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeRequests.length}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting offers from banks
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Offers</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Object.values(offers).flat().filter(o => o.status === 'pending').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Offers waiting for your response
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedRequests.length}</div>
            <p className="text-xs text-muted-foreground">
              Successfully processed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Requests List */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="active">
            Active
            {activeRequests.length > 0 && (
              <Badge variant="secondary" className="ml-2">{activeRequests.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="expired">Expired / Rejected</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {getFilteredRequests().length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No requests in this category</p>
                <p className="text-sm mb-4">Start by browsing available products</p>
                <Link href="/customer/products">
                  <Button>
                    Browse Products
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {getFilteredRequests().map(renderRequestCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Offers Dialog */}
      <Dialog open={showOffersDialog} onOpenChange={setShowOffersDialog}>
        <DialogContent className="sm:max-w-2xl">
          {acceptedOffer ? (
            <div className="py-8 text-center">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Offer Accepted!</h3>
              <p className="text-muted-foreground">
                The bank will contact you shortly to complete the application.
              </p>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Bank Offers</DialogTitle>
                <DialogDescription>
                  Compare and select the best offer for your needs
                </DialogDescription>
              </DialogHeader>
              {selectedRequest && (
                <div className="py-4">
                  <div className="space-y-4">
                    {(offers[selectedRequest.id] || []).map((offer) => {
                      const bank = getBankById(offer.bankId);
                      return (
                        <Card key={offer.id}>
                          <CardContent className="pt-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div
                                  className="h-12 w-12 rounded-full flex items-center justify-center text-white font-bold"
                                  style={{ backgroundColor: bank?.primaryColor }}
                                >
                                  {bank?.name.split(' ').map(w => w[0]).join('').slice(0, 3)}
                                </div>
                                <div>
                                  <h4 className="font-semibold">{bank?.name}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    Valid until {formatDate(offer.validUntil)}
                                  </p>
                                </div>
                              </div>
                              <Badge variant={offer.status === 'pending' ? 'warning' : 'secondary'}>
                                {offer.status}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <div>
                                <p className="text-sm text-muted-foreground">Amount</p>
                                <p className="font-semibold">{formatCurrency(offer.offeredAmount)}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Interest Rate</p>
                                <p className="font-semibold">{formatPercentage(offer.interestRate)} p.a.</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Monthly Payment</p>
                                <p className="font-semibold">{formatCurrency(offer.monthlyPayment)}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Total Repayment</p>
                                <p className="font-semibold">{formatCurrency(offer.totalRepayment)}</p>
                              </div>
                            </div>

                            {offer.specialTerms && (
                              <div className="p-3 rounded-lg bg-muted text-sm mb-4">
                                {offer.specialTerms}
                              </div>
                            )}

                            <div className="flex gap-2">
                              <Button
                                className="flex-1"
                                onClick={() => handleAcceptOffer(offer.id)}
                                disabled={offer.status !== 'pending'}
                              >
                                Accept Offer
                              </Button>
                              <Button variant="outline" disabled={offer.status !== 'pending'}>
                                Decline
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowOffersDialog(false)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
