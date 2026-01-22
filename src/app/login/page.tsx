"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Landmark, Users, Building2, AlertCircle } from "lucide-react";
import { demoCredentials } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<string>("customer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Customer form state
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPassword, setCustomerPassword] = useState("");

  // Bank form state
  const [bankEmail, setBankEmail] = useState("");
  const [bankPassword, setBankPassword] = useState("");

  useEffect(() => {
    const type = searchParams.get("type");
    if (type === "bank") {
      setActiveTab("bank");
    }
  }, [searchParams]);

  const handleCustomerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: customerEmail,
          password: customerPassword,
          loginType: "customer",
        }),
      });

      const data = await response.json();

      if (data.success) {
        router.push("/customer/dashboard");
      } else {
        setError(data.error || "Login failed");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBankLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: bankEmail,
          password: bankPassword,
          loginType: "bank",
        }),
      });

      const data = await response.json();

      if (data.success) {
        router.push("/bank/dashboard");
      } else {
        setError(data.error || "Login failed");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (type: "customer" | "bank") => {
    if (type === "customer") {
      setCustomerEmail(demoCredentials.customer.email);
      setCustomerPassword(demoCredentials.customer.password);
    } else {
      setBankEmail(demoCredentials.bank.nbk.email);
      setBankPassword(demoCredentials.bank.nbk.password);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <Link href="/" className="flex items-center gap-2">
            <Landmark className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary">Bawaba</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Sign in to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="customer" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Customer
                </TabsTrigger>
                <TabsTrigger value="bank" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Bank
                </TabsTrigger>
              </TabsList>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <TabsContent value="customer">
                <form onSubmit={handleCustomerLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customer-email">Email</Label>
                    <Input
                      id="customer-email"
                      type="email"
                      placeholder="your@email.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-password">Password</Label>
                    <Input
                      id="customer-password"
                      type="password"
                      placeholder="Enter your password"
                      value={customerPassword}
                      onChange={(e) => setCustomerPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => fillDemoCredentials("customer")}
                      className="text-sm text-primary hover:underline"
                    >
                      Use demo credentials
                    </button>
                  </div>
                </form>
                <div className="mt-6 text-center text-sm text-muted-foreground">
                  Don&apos;t have an account?{" "}
                  <Link href="/register" className="text-primary hover:underline">
                    Sign up
                  </Link>
                </div>
              </TabsContent>

              <TabsContent value="bank">
                <form onSubmit={handleBankLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bank-email">Bank Email</Label>
                    <Input
                      id="bank-email"
                      type="email"
                      placeholder="admin@yourbank.com"
                      value={bankEmail}
                      onChange={(e) => setBankEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bank-password">Password</Label>
                    <Input
                      id="bank-password"
                      type="password"
                      placeholder="Enter your password"
                      value={bankPassword}
                      onChange={(e) => setBankPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => fillDemoCredentials("bank")}
                      className="text-sm text-primary hover:underline"
                    >
                      Use demo credentials (NBK)
                    </button>
                  </div>
                </form>
                <div className="mt-6 p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">
                    <strong>Demo bank accounts:</strong><br />
                    NBK: admin@nbk.com<br />
                    KFH: admin@kfh.com<br />
                    Gulf Bank: admin@gulf.com<br />
                    Password: password123
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
