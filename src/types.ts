/**
 * Data structures and types for MarStore - POS & CRM
 */

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: 'Regular' | 'VIP';
  totalSpent: number;
  totalDebt: number;
  creditLimit: number;
  joinedDate: string;
  lastTransactionDate: string;
  avatar?: string;
  avatarColor?: string;
  manualInterest?: number;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  unit: string;
  image?: string;
}

export interface Transaction {
  id: string;
  customerId?: string;
  customerName: string;
  date: string;
  itemsCount: number;
  total: number;
  paymentMethod: 'Cash' | 'QRIS' | 'Transfer' | 'Credit';
  status: 'Completed' | 'Pending' | 'Cancelled';
  type: 'POS' | 'PPOB' | 'Dana Pinjam' | 'Debt_Payment';
  details?: string;
}

export interface Debt {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  dueDate: string;
  status: 'Unpaid' | 'Paid' | 'Overdue';
  dateAdded: string;
}

export interface Loan {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  interestRate: number;
  tenorMonths: number;
  monthlyInstallment: number;
  dueDate: string;
  status: 'Active' | 'Paid' | 'Overdue';
  dateAdded: string;
}

export interface PPOBProduct {
  id: string;
  name: string;
  category: 'Pulsa' | 'PLN' | 'PDAM' | 'BPJS';
  price: number;
  fee: number;
}

export interface PPOBTransaction {
  id: string;
  category: 'Pulsa' | 'PLN' | 'PDAM' | 'BPJS';
  targetNumber: string;
  productName: string;
  amount: number;
  status: 'Success' | 'Pending' | 'Failed';
  date: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  payer: string;
  date: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  address: string;
  outstandingBalance: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Cashier';
  status: 'Active' | 'Inactive';
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
}

