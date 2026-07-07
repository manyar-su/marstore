import { Customer, Product, Transaction, Debt, Loan, PPOBProduct, PPOBTransaction, Expense, Supplier, User, ActivityLog } from './types';

export const mockCustomers: Customer[] = [
  {
    id: 'CUST-001',
    name: 'Hadi',
    phone: '081299990001',
    email: 'hadi@email.com',
    status: 'Regular',
    totalSpent: 520000,
    totalDebt: 79000,
    creditLimit: 500000,
    joinedDate: '2026-05-10',
    lastTransactionDate: '2026-07-06 08:30',
    avatar: 'HD',
    avatarColor: 'bg-emerald-600 text-white'
  },
  {
    id: 'CUST-002',
    name: 'Asep',
    phone: '081299990002',
    email: 'asep@email.com',
    status: 'Regular',
    totalSpent: 410000,
    totalDebt: 19000,
    creditLimit: 500000,
    joinedDate: '2026-05-12',
    lastTransactionDate: '2026-07-06 08:45',
    avatar: 'AS',
    avatarColor: 'bg-teal-500 text-white'
  },
  {
    id: 'CUST-003',
    name: 'Ferry',
    phone: '081299990003',
    email: 'ferry@email.com',
    status: 'VIP',
    totalSpent: 1250000,
    totalDebt: 47000,
    creditLimit: 1000000,
    joinedDate: '2026-04-18',
    lastTransactionDate: '2026-07-06 09:00',
    avatar: 'FR',
    avatarColor: 'bg-cyan-500 text-white'
  },
  {
    id: 'CUST-004',
    name: 'Opik',
    phone: '081299990004',
    email: 'opik@email.com',
    status: 'Regular',
    totalSpent: 320000,
    totalDebt: 28000,
    creditLimit: 500000,
    joinedDate: '2026-05-20',
    lastTransactionDate: '2026-07-06 09:15',
    avatar: 'OP',
    avatarColor: 'bg-amber-600 text-white'
  },
  {
    id: 'CUST-005',
    name: 'Maris',
    phone: '081299990005',
    email: 'maris@email.com',
    status: 'VIP',
    totalSpent: 980000,
    totalDebt: 21500,
    creditLimit: 1000000,
    joinedDate: '2026-03-22',
    lastTransactionDate: '2026-07-06 09:30',
    avatar: 'MR',
    avatarColor: 'bg-indigo-600 text-white'
  }
];

export const mockProducts: Product[] = [
  {
    id: 'PROD-001',
    code: '8999901234567',
    name: 'Beras Pandan Wangi 5kg',
    category: 'Sembako',
    price: 85000,
    costPrice: 72000,
    stock: 24,
    unit: 'Karung'
  },
  {
    id: 'PROD-002',
    code: '8999901234568',
    name: 'Minyak Goreng Bimoli 2L',
    category: 'Minyak & Mentega',
    price: 36000,
    costPrice: 31500,
    stock: 40,
    unit: 'Pouch'
  },
  {
    id: 'PROD-003',
    code: '8999901234569',
    name: 'Gula Pasir Gulaku 1kg',
    category: 'Sembako',
    price: 17500,
    costPrice: 15200,
    stock: 15,
    unit: 'Pcs'
  },
  {
    id: 'PROD-004',
    code: '8999901234570',
    name: 'Indomie Goreng Spesial',
    category: 'Mie Instan',
    price: 3100,
    costPrice: 2600,
    stock: 120,
    unit: 'Bungkus'
  },
  {
    id: 'PROD-005',
    code: '8999901234571',
    name: 'Telur Ayam Negeri (1kg)',
    category: 'Sembako',
    price: 28000,
    costPrice: 24500,
    stock: 8,
    unit: 'Kg'
  },
  {
    id: 'PROD-006',
    code: '8999901234572',
    name: 'Kopi Kapal Api Spesial 165g',
    category: 'Minuman',
    price: 14500,
    costPrice: 12000,
    stock: 35,
    unit: 'Pcs'
  },
  {
    id: 'PROD-007',
    code: '8999901234573',
    name: 'Susu Kental Manis Frisian Flag 370g',
    category: 'Susu & Olahan',
    price: 12200,
    costPrice: 10500,
    stock: 5,
    unit: 'Kaleng'
  },
  {
    id: 'PROD-008',
    code: '8999901234574',
    name: 'Teh Celup Sariwangi isi 25',
    category: 'Minuman',
    price: 6800,
    costPrice: 5500,
    stock: 50,
    unit: 'Kotak'
  }
];

export const mockTransactions: Transaction[] = [
  {
    id: 'TRX-9481',
    customerId: 'CUST-003',
    customerName: 'Ferry',
    date: '2026-07-06 10:12',
    itemsCount: 3,
    total: 138500,
    paymentMethod: 'QRIS',
    status: 'Completed',
    type: 'POS'
  },
  {
    id: 'TRX-9412',
    customerName: 'Umum (Walk-In)',
    date: '2026-07-06 09:40',
    itemsCount: 1,
    total: 36000,
    paymentMethod: 'Cash',
    status: 'Completed',
    type: 'POS'
  },
  {
    id: 'TRX-8311',
    customerId: 'CUST-001',
    customerName: 'Hadi',
    date: '2026-07-05 14:23',
    itemsCount: 5,
    total: 215000,
    paymentMethod: 'Credit',
    status: 'Completed',
    type: 'POS'
  },
  {
    id: 'TRX-7822',
    customerName: 'Sistem PPOB Gateway',
    date: '2026-07-04 18:30',
    itemsCount: 1,
    total: 51500,
    paymentMethod: 'QRIS',
    status: 'Completed',
    type: 'PPOB',
    details: 'Pulsa Telkomsel 50rb ke 081211223344'
  },
  {
    id: 'TRX-6112',
    customerId: 'CUST-003',
    customerName: 'Ferry',
    date: '2026-07-02 11:20',
    itemsCount: 0,
    total: 500000,
    paymentMethod: 'Transfer',
    status: 'Completed',
    type: 'Debt_Payment',
    details: 'Pembayaran Sebagian Hutang'
  }
];

export const mockDebts: Debt[] = [
  {
    id: 'DEBT-101',
    customerId: 'CUST-001',
    customerName: 'Hadi',
    amount: 79000,
    dueDate: '2026-07-15',
    status: 'Unpaid',
    dateAdded: '2026-06-25'
  },
  {
    id: 'DEBT-102',
    customerId: 'CUST-002',
    customerName: 'Asep',
    amount: 19000,
    dueDate: '2026-07-20',
    status: 'Unpaid',
    dateAdded: '2026-07-01'
  },
  {
    id: 'DEBT-103',
    customerId: 'CUST-003',
    customerName: 'Ferry',
    amount: 47000,
    dueDate: '2026-07-10',
    status: 'Unpaid',
    dateAdded: '2026-06-15'
  },
  {
    id: 'DEBT-104',
    customerId: 'CUST-004',
    customerName: 'Opik',
    amount: 28000,
    dueDate: '2026-07-18',
    status: 'Unpaid',
    dateAdded: '2026-07-04'
  },
  {
    id: 'DEBT-105',
    customerId: 'CUST-005',
    customerName: 'Maris',
    amount: 21500,
    dueDate: '2026-07-22',
    status: 'Unpaid',
    dateAdded: '2026-07-05'
  }
];

export const mockLoans: Loan[] = [
  {
    id: 'LOAN-201',
    customerId: 'CUST-003',
    customerName: 'Ferry',
    amount: 5000000,
    interestRate: 2,
    tenorMonths: 6,
    monthlyInstallment: 933333,
    dueDate: '2026-07-25',
    status: 'Active',
    dateAdded: '2026-06-25'
  },
  {
    id: 'LOAN-202',
    customerId: 'CUST-005',
    customerName: 'Maris',
    amount: 2000000,
    interestRate: 1.5,
    tenorMonths: 3,
    monthlyInstallment: 696667,
    dueDate: '2026-07-28',
    status: 'Active',
    dateAdded: '2026-05-28'
  }
];

export const mockPPOBProducts: PPOBProduct[] = [
  { id: 'PPOB-001', name: 'Pulsa Telkomsel 5.000', category: 'Pulsa', price: 5000, fee: 1500 },
  { id: 'PPOB-002', name: 'Pulsa Telkomsel 10.000', category: 'Pulsa', price: 10000, fee: 1500 },
  { id: 'PPOB-003', name: 'Pulsa Telkomsel 50.000', category: 'Pulsa', price: 50000, fee: 1500 },
  { id: 'PPOB-004', name: 'Pulsa Indosat 10.000', category: 'Pulsa', price: 10000, fee: 1300 },
  { id: 'PPOB-005', name: 'Pulsa XL Axiata 50.000', category: 'Pulsa', price: 50000, fee: 1400 },
  
  { id: 'PPOB-011', name: 'Token Listrik PLN 20.000', category: 'PLN', price: 20000, fee: 2500 },
  { id: 'PPOB-012', name: 'Token Listrik PLN 50.000', category: 'PLN', price: 50000, fee: 2500 },
  { id: 'PPOB-013', name: 'Token Listrik PLN 100.000', category: 'PLN', price: 100000, fee: 2500 },
  
  { id: 'PPOB-021', name: 'PDAM Surabaya / Jatim', category: 'PDAM', price: 45000, fee: 3000 },
  { id: 'PPOB-022', name: 'PDAM Jakarta / PAM Jaya', category: 'PDAM', price: 62000, fee: 3000 },
  
  { id: 'PPOB-031', name: 'BPJS Kesehatan Kelas I', category: 'BPJS', price: 150000, fee: 2500 },
  { id: 'PPOB-032', name: 'BPJS Kesehatan Kelas II', category: 'BPJS', price: 100000, fee: 2500 }
];

export const mockPPOBTransactions: PPOBTransaction[] = [
  {
    id: 'PPOB-TRX-101',
    category: 'Pulsa',
    targetNumber: '081211223344',
    productName: 'Pulsa Telkomsel 50.000',
    amount: 51500,
    status: 'Success',
    date: '2026-07-04 18:30'
  },
  {
    id: 'PPOB-TRX-102',
    category: 'PLN',
    targetNumber: '14234567890',
    productName: 'Token Listrik PLN 100.000',
    amount: 102500,
    status: 'Success',
    date: '2026-07-03 11:15'
  }
];

export const mockExpenses: Expense[] = [
  {
    id: 'EXP-001',
    category: 'Gaji Karyawan',
    amount: 4500000,
    description: 'Pembayaran Gaji Kasir & Admin Toko',
    payer: 'Owner',
    date: '2026-06-30'
  },
  {
    id: 'EXP-002',
    category: 'Sewa Ruko',
    amount: 3000000,
    description: 'Sewa Gedung Ruko Bulanan',
    payer: 'Owner',
    date: '2026-06-28'
  },
  {
    id: 'EXP-003',
    category: 'Listrik & Air',
    amount: 1200000,
    description: 'Pembayaran Tagihan PLN & PAM Toko',
    payer: 'Admin',
    date: '2026-07-01'
  }
];

export const mockSuppliers: Supplier[] = [
  {
    id: 'SUPP-001',
    name: 'PT Sinar Sosro Distributor',
    contact: 'Budi Hartono',
    phone: '021-5551234',
    address: 'Kawasan Industri Pulogadung Blok B No. 12, Jakarta',
    outstandingBalance: 0
  },
  {
    id: 'SUPP-002',
    name: 'Indofood Sukses Makmur Tbk',
    contact: 'Hendra Wijaya',
    phone: '021-5556789',
    address: 'Jl. Sudirman No. 56, Jakarta Pusat',
    outstandingBalance: 2500000
  },
  {
    id: 'SUPP-003',
    name: 'Distributor Sembako Mandiri',
    contact: 'Iwan Setiawan',
    phone: '081299887766',
    address: 'Pasar Induk Kramat Jati Los C No. 4, Jakarta Timur',
    outstandingBalance: 4800000
  }
];

export const mockUsers: User[] = [
  {
    id: 'USER-01',
    name: 'Ibrahim Mariez',
    email: 'mariezibrahim93@gmail.com',
    role: 'Owner',
    status: 'Active'
  },
  {
    id: 'USER-02',
    name: 'Sarah Amelia',
    email: 'sarah.amelia@marstore.com',
    role: 'Admin',
    status: 'Active'
  },
  {
    id: 'USER-03',
    name: 'Rian Kurnia',
    email: 'rian.kurnia@marstore.com',
    role: 'Cashier',
    status: 'Active'
  }
];

export const mockActivityLogs: ActivityLog[] = [
  {
    id: 'LOG-9481',
    timestamp: '2026-07-06 10:12',
    user: 'Rian Kurnia (Cashier)',
    action: 'Transaksi POS',
    details: 'Berhasil memproses transaksi senilai Rp 138.500 untuk Joko Widodo (CUST-003)',
    type: 'success'
  },
  {
    id: 'LOG-8812',
    timestamp: '2026-07-06 09:10',
    user: 'Sarah Amelia (Admin)',
    action: 'Pembaruan Stok',
    details: 'Menambah stok Berhas Pandan Wangi 5kg sebanyak 20 unit',
    type: 'info'
  },
  {
    id: 'LOG-7711',
    timestamp: '2026-07-05 16:45',
    user: 'Ibrahim Mariez (Owner)',
    action: 'Pencairan Kredit',
    details: 'Pencairan Dana Pinjam Rp 2.000.000 ke Andi Wijaya (CUST-005) disetujui',
    type: 'warning'
  }
];
