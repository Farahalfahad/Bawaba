// Core Types for Bawaba Bank Aggregator

export type UserRole = 'customer' | 'bank_admin';

export interface User {
  id: string;
  email: string;
  password: string; // hashed
  name: string;
  nameAr: string;
  role: UserRole;
  phone?: string;
  civilId?: string; // Kuwait Civil ID
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer extends User {
  role: 'customer';
  linkedAccounts: LinkedAccount[];
  monthlyIncome?: number;
  employmentStatus?: 'employed' | 'self_employed' | 'retired' | 'student' | 'unemployed';
  employer?: string;
}

export interface BankAdmin extends User {
  role: 'bank_admin';
  bankId: string;
  position?: string;
}

export interface Bank {
  id: string;
  name: string;
  nameAr: string;
  logo: string;
  primaryColor: string;
  website: string;
  swift: string;
  established: number;
  headquarters: string;
  isActive: boolean;
  createdAt: Date;
}

export interface LinkedAccount {
  id: string;
  customerId: string;
  bankId: string;
  accountNumber: string;
  accountType: 'checking' | 'savings' | 'investment';
  balance: number;
  currency: 'KWD' | 'USD' | 'EUR' | 'GBP';
  isActive: boolean;
  lastSynced: Date;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  accountId: string;
  type: 'credit' | 'debit';
  amount: number;
  currency: string;
  category: TransactionCategory;
  description: string;
  merchant?: string;
  date: Date;
}

export type TransactionCategory =
  | 'salary'
  | 'transfer'
  | 'shopping'
  | 'groceries'
  | 'dining'
  | 'entertainment'
  | 'utilities'
  | 'rent'
  | 'healthcare'
  | 'education'
  | 'travel'
  | 'investment'
  | 'other';

export type ProductCategory =
  | 'fixed_deposit'
  | 'savings_account'
  | 'credit_card'
  | 'personal_loan'
  | 'home_loan'
  | 'car_loan'
  | 'business_loan'
  | 'investment';

export interface BankProduct {
  id: string;
  bankId: string;
  name: string;
  nameAr: string;
  category: ProductCategory;
  description: string;
  descriptionAr: string;
  features: string[];
  featuresAr: string[];

  // For loans
  interestRate?: number; // Annual percentage
  minAmount?: number;
  maxAmount?: number;
  minTenure?: number; // months
  maxTenure?: number;
  processingFee?: number; // percentage

  // For deposits
  depositRate?: number;
  minDeposit?: number;

  // For credit cards
  annualFee?: number;
  cashbackRate?: number;
  rewardPoints?: number; // per KWD spent
  creditLimit?: { min: number; max: number };

  // Promotions
  isPromoted: boolean;
  promotionText?: string;
  promotionTextAr?: string;
  promotionEndDate?: Date;

  // Status
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type RequestStatus =
  | 'pending'
  | 'reviewing'
  | 'offers_received'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'completed';

export interface ProductRequest {
  id: string;
  customerId: string;
  productCategory: ProductCategory;
  requestedAmount?: number;
  requestedTenure?: number;
  purpose?: string;
  notes?: string;
  status: RequestStatus;

  // Customer details at time of request
  monthlyIncome: number;
  employmentStatus: string;
  employer?: string;

  // Metadata
  viewedByBanks: string[]; // bank IDs
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
}

export type OfferStatus =
  | 'pending'
  | 'viewed'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'withdrawn';

export interface BankOffer {
  id: string;
  requestId: string;
  bankId: string;
  productId: string;

  // Offer details
  offeredAmount: number;
  interestRate: number;
  tenure: number;
  monthlyPayment: number;
  processingFee: number;
  totalRepayment: number;

  // Additional terms
  specialTerms?: string;
  validUntil: Date;

  status: OfferStatus;
  viewedAt?: Date;
  respondedAt?: Date;
  createdAt: Date;
}

export interface SavingsInsight {
  id: string;
  customerId: string;
  type: 'spending_pattern' | 'saving_opportunity' | 'product_recommendation' | 'budget_alert';
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  potentialSavings?: number;
  relatedCategory?: TransactionCategory;
  relatedProductId?: string;
  isRead: boolean;
  createdAt: Date;
}

// Analytics types for bank dashboard
export interface BankAnalytics {
  bankId: string;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  date: Date;

  // Product metrics
  totalProducts: number;
  activeProducts: number;

  // Request metrics
  requestsReceived: number;
  offersSubmitted: number;
  offersAccepted: number;
  conversionRate: number;

  // Revenue metrics
  totalDisbursed: number;
  averageLoanSize: number;

  // Comparison metrics
  marketShare: number;
  competitorComparison: {
    bankId: string;
    category: ProductCategory;
    ourRate: number;
    theirRate: number;
  }[];
}

export interface MarketComparison {
  category: ProductCategory;
  banks: {
    bankId: string;
    bankName: string;
    avgRate: number;
    minRate: number;
    maxRate: number;
    productCount: number;
  }[];
  marketAverage: number;
  bestRate: number;
  worstRate: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Session types
export interface Session {
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    bankId?: string;
  };
  expires: string;
}
