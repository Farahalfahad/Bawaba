import {
  Customer,
  BankAdmin,
  LinkedAccount,
  Transaction,
  ProductRequest,
  BankOffer,
  SavingsInsight,
  TransactionCategory,
} from '../types';

// In-memory store for demo purposes
// In production, this would be replaced with a real database

// Sample customers
export const customers: Customer[] = [
  {
    id: 'cust-1',
    email: 'ahmed@example.com',
    password: '$2a$10$rQnM1xJ8PvFZLqVJhHBPZOhFZvF8GrWqI6H0T8K5vMm1o3z.Ld5Hy', // password123
    name: 'Ahmed Al-Sabah',
    nameAr: 'أحمد الصباح',
    role: 'customer',
    phone: '+965 9999 1234',
    civilId: '299012345678',
    monthlyIncome: 2500,
    employmentStatus: 'employed',
    employer: 'Kuwait Oil Company',
    linkedAccounts: [],
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'cust-2',
    email: 'fatima@example.com',
    password: '$2a$10$rQnM1xJ8PvFZLqVJhHBPZOhFZvF8GrWqI6H0T8K5vMm1o3z.Ld5Hy',
    name: 'Fatima Al-Ahmad',
    nameAr: 'فاطمة الأحمد',
    role: 'customer',
    phone: '+965 9999 5678',
    civilId: '299087654321',
    monthlyIncome: 1800,
    employmentStatus: 'employed',
    employer: 'Ministry of Education',
    linkedAccounts: [],
    createdAt: new Date('2024-02-10'),
    updatedAt: new Date('2024-02-10'),
  },
];

// Sample bank admins
export const bankAdmins: BankAdmin[] = [
  {
    id: 'admin-nbk-1',
    email: 'admin@nbk.com',
    password: '$2a$10$rQnM1xJ8PvFZLqVJhHBPZOhFZvF8GrWqI6H0T8K5vMm1o3z.Ld5Hy',
    name: 'Mohammad Al-Rashid',
    nameAr: 'محمد الراشد',
    role: 'bank_admin',
    bankId: 'nbk',
    position: 'Product Manager',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'admin-kfh-1',
    email: 'admin@kfh.com',
    password: '$2a$10$rQnM1xJ8PvFZLqVJhHBPZOhFZvF8GrWqI6H0T8K5vMm1o3z.Ld5Hy',
    name: 'Nora Al-Mutairi',
    nameAr: 'نورة المطيري',
    role: 'bank_admin',
    bankId: 'kfh',
    position: 'Senior Manager',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'admin-gulf-1',
    email: 'admin@gulf.com',
    password: '$2a$10$rQnM1xJ8PvFZLqVJhHBPZOhFZvF8GrWqI6H0T8K5vMm1o3z.Ld5Hy',
    name: 'Sara Al-Farhan',
    nameAr: 'سارة الفرحان',
    role: 'bank_admin',
    bankId: 'gulf',
    position: 'Digital Products Lead',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
];

// Sample linked accounts
export const linkedAccounts: LinkedAccount[] = [
  {
    id: 'acc-1',
    customerId: 'cust-1',
    bankId: 'nbk',
    accountNumber: '****4521',
    accountType: 'checking',
    balance: 3500.750,
    currency: 'KWD',
    isActive: true,
    lastSynced: new Date(),
    createdAt: new Date('2024-01-20'),
  },
  {
    id: 'acc-2',
    customerId: 'cust-1',
    bankId: 'kfh',
    accountNumber: '****7832',
    accountType: 'savings',
    balance: 12500.000,
    currency: 'KWD',
    isActive: true,
    lastSynced: new Date(),
    createdAt: new Date('2024-02-01'),
  },
  {
    id: 'acc-3',
    customerId: 'cust-2',
    bankId: 'gulf',
    accountNumber: '****9012',
    accountType: 'checking',
    balance: 1850.500,
    currency: 'KWD',
    isActive: true,
    lastSynced: new Date(),
    createdAt: new Date('2024-02-15'),
  },
];

// Sample transactions
export const transactions: Transaction[] = [
  // Customer 1 - NBK Account transactions
  { id: 'txn-1', accountId: 'acc-1', type: 'credit', amount: 2500, currency: 'KWD', category: 'salary', description: 'Monthly Salary', date: new Date('2024-12-01') },
  { id: 'txn-2', accountId: 'acc-1', type: 'debit', amount: 450, currency: 'KWD', category: 'rent', description: 'Monthly Rent', date: new Date('2024-12-02') },
  { id: 'txn-3', accountId: 'acc-1', type: 'debit', amount: 85.500, currency: 'KWD', category: 'groceries', description: 'Carrefour', merchant: 'Carrefour', date: new Date('2024-12-03') },
  { id: 'txn-4', accountId: 'acc-1', type: 'debit', amount: 125.000, currency: 'KWD', category: 'dining', description: 'Restaurant', merchant: 'The Avenues', date: new Date('2024-12-05') },
  { id: 'txn-5', accountId: 'acc-1', type: 'debit', amount: 45.000, currency: 'KWD', category: 'utilities', description: 'MEW Bill', date: new Date('2024-12-07') },
  { id: 'txn-6', accountId: 'acc-1', type: 'debit', amount: 200.000, currency: 'KWD', category: 'shopping', description: 'Zara', merchant: 'Zara', date: new Date('2024-12-10') },
  { id: 'txn-7', accountId: 'acc-1', type: 'debit', amount: 35.000, currency: 'KWD', category: 'entertainment', description: 'Netflix & OSN', date: new Date('2024-12-12') },
  { id: 'txn-8', accountId: 'acc-1', type: 'debit', amount: 150.000, currency: 'KWD', category: 'healthcare', description: 'Pharmacy', date: new Date('2024-12-15') },
  { id: 'txn-9', accountId: 'acc-1', type: 'credit', amount: 500.000, currency: 'KWD', category: 'transfer', description: 'Transfer from KFH', date: new Date('2024-12-18') },
  { id: 'txn-10', accountId: 'acc-1', type: 'debit', amount: 75.000, currency: 'KWD', category: 'groceries', description: 'Sultan Center', merchant: 'Sultan Center', date: new Date('2024-12-20') },

  // Customer 1 - KFH Account transactions
  { id: 'txn-11', accountId: 'acc-2', type: 'credit', amount: 1000, currency: 'KWD', category: 'transfer', description: 'Savings Transfer', date: new Date('2024-12-01') },
  { id: 'txn-12', accountId: 'acc-2', type: 'debit', amount: 500, currency: 'KWD', category: 'transfer', description: 'Transfer to NBK', date: new Date('2024-12-18') },
  { id: 'txn-13', accountId: 'acc-2', type: 'credit', amount: 45.500, currency: 'KWD', category: 'investment', description: 'Investment Return', date: new Date('2024-12-25') },

  // Customer 2 - Gulf Bank transactions
  { id: 'txn-14', accountId: 'acc-3', type: 'credit', amount: 1800, currency: 'KWD', category: 'salary', description: 'Monthly Salary', date: new Date('2024-12-01') },
  { id: 'txn-15', accountId: 'acc-3', type: 'debit', amount: 350, currency: 'KWD', category: 'rent', description: 'Monthly Rent', date: new Date('2024-12-02') },
  { id: 'txn-16', accountId: 'acc-3', type: 'debit', amount: 120, currency: 'KWD', category: 'groceries', description: 'Lulu Hypermarket', merchant: 'Lulu', date: new Date('2024-12-05') },
  { id: 'txn-17', accountId: 'acc-3', type: 'debit', amount: 65, currency: 'KWD', category: 'dining', description: 'Coffee Shop', date: new Date('2024-12-08') },
  { id: 'txn-18', accountId: 'acc-3', type: 'debit', amount: 250, currency: 'KWD', category: 'education', description: 'Course Fee', date: new Date('2024-12-10') },
];

// Sample product requests
export const productRequests: ProductRequest[] = [
  {
    id: 'req-1',
    customerId: 'cust-1',
    productCategory: 'personal_loan',
    requestedAmount: 10000,
    requestedTenure: 36,
    purpose: 'Home renovation',
    notes: 'Looking for the best rate available',
    status: 'offers_received',
    monthlyIncome: 2500,
    employmentStatus: 'employed',
    employer: 'Kuwait Oil Company',
    viewedByBanks: ['nbk', 'kfh', 'gulf', 'burgan'],
    createdAt: new Date('2024-12-15'),
    updatedAt: new Date('2024-12-18'),
    expiresAt: new Date('2025-01-15'),
  },
  {
    id: 'req-2',
    customerId: 'cust-1',
    productCategory: 'credit_card',
    status: 'pending',
    monthlyIncome: 2500,
    employmentStatus: 'employed',
    employer: 'Kuwait Oil Company',
    viewedByBanks: ['nbk'],
    createdAt: new Date('2024-12-20'),
    updatedAt: new Date('2024-12-20'),
    expiresAt: new Date('2025-01-20'),
  },
  {
    id: 'req-3',
    customerId: 'cust-2',
    productCategory: 'car_loan',
    requestedAmount: 15000,
    requestedTenure: 60,
    purpose: 'New car purchase',
    status: 'reviewing',
    monthlyIncome: 1800,
    employmentStatus: 'employed',
    employer: 'Ministry of Education',
    viewedByBanks: ['gulf', 'nbk'],
    createdAt: new Date('2024-12-22'),
    updatedAt: new Date('2024-12-22'),
    expiresAt: new Date('2025-01-22'),
  },
];

// Sample bank offers
export const bankOffers: BankOffer[] = [
  {
    id: 'offer-1',
    requestId: 'req-1',
    bankId: 'nbk',
    productId: 'nbk-pl-1',
    offeredAmount: 10000,
    interestRate: 5.25,
    tenure: 36,
    monthlyPayment: 301.45,
    processingFee: 100,
    totalRepayment: 10852.20,
    specialTerms: 'Exclusive rate for salary transfer customers',
    validUntil: new Date('2025-01-10'),
    status: 'pending',
    createdAt: new Date('2024-12-17'),
  },
  {
    id: 'offer-2',
    requestId: 'req-1',
    bankId: 'kfh',
    productId: 'kfh-pl-1',
    offeredAmount: 10000,
    interestRate: 5.0,
    tenure: 36,
    monthlyPayment: 299.50,
    processingFee: 100,
    totalRepayment: 10782.00,
    specialTerms: 'Sharia-compliant Tawarruq financing',
    validUntil: new Date('2025-01-12'),
    status: 'pending',
    createdAt: new Date('2024-12-18'),
  },
  {
    id: 'offer-3',
    requestId: 'req-1',
    bankId: 'gulf',
    productId: 'gulf-pl-1',
    offeredAmount: 10000,
    interestRate: 5.5,
    tenure: 36,
    monthlyPayment: 302.95,
    processingFee: 0,
    totalRepayment: 10906.20,
    specialTerms: 'Zero processing fee promotion',
    validUntil: new Date('2025-01-08'),
    status: 'viewed',
    viewedAt: new Date('2024-12-19'),
    createdAt: new Date('2024-12-17'),
  },
];

// Sample savings insights
export const savingsInsights: SavingsInsight[] = [
  {
    id: 'insight-1',
    customerId: 'cust-1',
    type: 'spending_pattern',
    title: 'High Dining Expenses',
    titleAr: 'نفقات طعام مرتفعة',
    description: 'Your dining expenses are 30% higher than last month. Consider cooking at home more often.',
    descriptionAr: 'نفقات الطعام أعلى بنسبة 30% من الشهر الماضي. فكر في الطبخ في المنزل أكثر.',
    potentialSavings: 75,
    relatedCategory: 'dining',
    isRead: false,
    createdAt: new Date('2024-12-20'),
  },
  {
    id: 'insight-2',
    customerId: 'cust-1',
    type: 'saving_opportunity',
    title: 'Better Savings Rate Available',
    titleAr: 'معدل ادخار أفضل متاح',
    description: 'Boubyan Bank offers 4.8% on fixed deposits - 0.3% higher than your current rate.',
    descriptionAr: 'يقدم بنك بوبيان 4.8% على الودائع الثابتة - أعلى بنسبة 0.3% من معدلك الحالي.',
    potentialSavings: 125,
    relatedProductId: 'boubyan-fd-1',
    isRead: false,
    createdAt: new Date('2024-12-19'),
  },
  {
    id: 'insight-3',
    customerId: 'cust-1',
    type: 'product_recommendation',
    title: 'Credit Card with Better Cashback',
    titleAr: 'بطاقة ائتمان باسترداد نقدي أفضل',
    description: 'Based on your spending, Burgan Visa Infinite could save you KWD 50/month in cashback.',
    descriptionAr: 'بناءً على إنفاقك، يمكن لبطاقة برقان فيزا إنفينيت توفير 50 دينار شهريًا من الاسترداد النقدي.',
    potentialSavings: 50,
    relatedProductId: 'burgan-cc-1',
    isRead: true,
    createdAt: new Date('2024-12-18'),
  },
  {
    id: 'insight-4',
    customerId: 'cust-1',
    type: 'budget_alert',
    title: 'Shopping Budget Exceeded',
    titleAr: 'تجاوز ميزانية التسوق',
    description: "You've spent KWD 200 on shopping this month, which is above your usual KWD 150.",
    descriptionAr: 'أنفقت 200 دينار على التسوق هذا الشهر، وهو أعلى من المعتاد 150 دينار.',
    relatedCategory: 'shopping',
    isRead: false,
    createdAt: new Date('2024-12-21'),
  },
];

// Helper functions
export function getCustomerById(id: string): Customer | undefined {
  return customers.find((c) => c.id === id);
}

export function getCustomerByEmail(email: string): Customer | undefined {
  return customers.find((c) => c.email === email);
}

export function getBankAdminByEmail(email: string): BankAdmin | undefined {
  return bankAdmins.find((a) => a.email === email);
}

export function getBankAdminById(id: string): BankAdmin | undefined {
  return bankAdmins.find((a) => a.id === id);
}

export function getLinkedAccountsByCustomer(customerId: string): LinkedAccount[] {
  return linkedAccounts.filter((a) => a.customerId === customerId);
}

export function getTransactionsByAccount(accountId: string): Transaction[] {
  return transactions.filter((t) => t.accountId === accountId).sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function getTransactionsByCustomer(customerId: string): Transaction[] {
  const customerAccounts = getLinkedAccountsByCustomer(customerId);
  const accountIds = customerAccounts.map((a) => a.id);
  return transactions
    .filter((t) => accountIds.includes(t.accountId))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function getRequestsByCustomer(customerId: string): ProductRequest[] {
  return productRequests.filter((r) => r.customerId === customerId);
}

export function getRequestById(id: string): ProductRequest | undefined {
  return productRequests.find((r) => r.id === id);
}

export function getOffersByRequest(requestId: string): BankOffer[] {
  return bankOffers.filter((o) => o.requestId === requestId);
}

export function getOffersByBank(bankId: string): BankOffer[] {
  return bankOffers.filter((o) => o.bankId === bankId);
}

export function getInsightsByCustomer(customerId: string): SavingsInsight[] {
  return savingsInsights.filter((i) => i.customerId === customerId);
}

export function getRequestsForBank(bankId: string): ProductRequest[] {
  // Return all active requests that the bank can make offers on
  return productRequests.filter((r) =>
    r.status === 'pending' || r.status === 'reviewing' || r.status === 'offers_received'
  );
}

export function getSpendingByCategory(customerId: string): { category: TransactionCategory; amount: number }[] {
  const txns = getTransactionsByCustomer(customerId).filter((t) => t.type === 'debit');
  const spending: Record<string, number> = {};

  txns.forEach((t) => {
    spending[t.category] = (spending[t.category] || 0) + t.amount;
  });

  return Object.entries(spending)
    .map(([category, amount]) => ({ category: category as TransactionCategory, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function getTotalBalance(customerId: string): number {
  return getLinkedAccountsByCustomer(customerId).reduce((sum, acc) => sum + acc.balance, 0);
}
