import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { kuwaitBanks } from "@/lib/data/banks";
import {
  Building2,
  CreditCard,
  PiggyBank,
  TrendingUp,
  Shield,
  Users,
  ArrowRight,
  Landmark,
  Home,
  Briefcase,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Landmark className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary">Bawaba</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#products" className="text-sm font-medium hover:text-primary transition-colors">
              Products
            </Link>
            <Link href="#banks" className="text-sm font-medium hover:text-primary transition-colors">
              Banks
            </Link>
            <Link href="#how-it-works" className="text-sm font-medium hover:text-primary transition-colors">
              How it Works
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/login?type=customer">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Your Gateway to{" "}
            <span className="text-primary">Kuwait&apos;s Best</span>{" "}
            Banking Products
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Compare loans, credit cards, and deposits from all major Kuwait banks.
            Get personalized offers and make smarter financial decisions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login?type=customer">
              <Button size="lg" className="w-full sm:w-auto">
                <Users className="mr-2 h-5 w-5" />
                For Customers
              </Button>
            </Link>
            <Link href="/login?type=bank">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                <Building2 className="mr-2 h-5 w-5" />
                For Banks
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Compare & Save</CardTitle>
              <CardDescription>
                Compare interest rates, fees, and features across all Kuwait banks to find the best deals.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Secure & Private</CardTitle>
              <CardDescription>
                Your data is protected with bank-level security. We never share your information without consent.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <PiggyBank className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Smart Insights</CardTitle>
              <CardDescription>
                Get personalized recommendations based on your spending patterns and financial goals.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Explore Banking Products</h2>
        <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
          Find the perfect financial product for your needs from Kuwait&apos;s leading banks.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/login?type=customer">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Briefcase className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">Personal Loans</h3>
                <p className="text-sm text-muted-foreground">
                  Quick loans up to KWD 25,000 with competitive rates
                </p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/login?type=customer">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <CreditCard className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="font-semibold mb-2">Credit Cards</h3>
                <p className="text-sm text-muted-foreground">
                  Rewards, cashback, and premium travel cards
                </p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/login?type=customer">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Home className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Home Loans</h3>
                <p className="text-sm text-muted-foreground">
                  Finance your dream home with flexible terms
                </p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/login?type=customer">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <PiggyBank className="h-6 w-6 text-amber-600" />
                </div>
                <h3 className="font-semibold mb-2">Fixed Deposits</h3>
                <p className="text-sm text-muted-foreground">
                  Secure savings with guaranteed returns
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>

      {/* Banks Section */}
      <section id="banks" className="bg-muted/50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Partner Banks</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            We work with all major banks in Kuwait to bring you the best offers.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
            {kuwaitBanks.map((bank) => (
              <Card key={bank.id} className="flex items-center justify-center p-6 hover:shadow-md transition-shadow">
                <div className="text-center">
                  <div
                    className="h-16 w-16 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-lg"
                    style={{ backgroundColor: bank.primaryColor }}
                  >
                    {bank.name.split(' ').map(w => w[0]).join('').slice(0, 3)}
                  </div>
                  <p className="text-sm font-medium">{bank.name}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">How It Works</h2>
        <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
          Getting the best banking products has never been easier.
        </p>
        <div className="grid md:grid-cols-4 gap-8">
          {[
            { step: 1, title: "Create Account", desc: "Sign up in minutes with your Civil ID" },
            { step: 2, title: "Link Accounts", desc: "Connect your existing bank accounts securely" },
            { step: 3, title: "Get Insights", desc: "Receive personalized recommendations" },
            { step: 4, title: "Compare & Apply", desc: "Choose the best offer and apply directly" },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                {item.step}
              </div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Join thousands of Kuwaitis who are already saving money with Bawaba.
          </p>
          <Link href="/login?type=customer">
            <Button size="lg" variant="secondary">
              Create Free Account
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <Link href="/" className="flex items-center gap-2 mb-4">
                <Landmark className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold">Bawaba</span>
              </Link>
              <p className="text-sm text-muted-foreground">
                Your gateway to Kuwait&apos;s best banking products.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Products</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-primary">Personal Loans</Link></li>
                <li><Link href="#" className="hover:text-primary">Credit Cards</Link></li>
                <li><Link href="#" className="hover:text-primary">Home Loans</Link></li>
                <li><Link href="#" className="hover:text-primary">Fixed Deposits</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-primary">About Us</Link></li>
                <li><Link href="#" className="hover:text-primary">Contact</Link></li>
                <li><Link href="#" className="hover:text-primary">Careers</Link></li>
                <li><Link href="#" className="hover:text-primary">Press</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-primary">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-primary">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-primary">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Bawaba. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
