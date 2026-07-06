import React, { useState } from 'react';
import { 
  Plus, 
  Check, 
  Coins, 
  CreditCard, 
  Search, 
  TrendingUp, 
  Sparkles, 
  UserCheck, 
  ShoppingCart,
  DollarSign,
  Users,
  X,
  PlusCircle,
  Clock,
  MessageCircle,
  Settings,
  Percent,
  Smartphone,
  Trash2,
  ImagePlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Customer, Product, Transaction, Debt, Loan } from '../types';
import { formatRupiah } from '../utils';
import CalendarWidget from './CalendarWidget';

// Pre-defined quick products list matching the handwritten ledger images for quick input
const QUICK_PRODUCTS = [
  { name: 'Dji Sam Soe', price: 23000, category: 'Rokok' },
  { name: 'Djarum 76', price: 18000, category: 'Rokok' },
  { name: 'Djam Cklat', price: 19000, category: 'Rokok' },
  { name: '234 Silver', price: 19000, category: 'Rokok' },
  { name: 'Djm Super', price: 28000, category: 'Rokok' },
  { name: 'Magnum Fl', price: 29000, category: 'Rokok' },
  { name: 'Marlboro', price: 41000, category: 'Rokok' },
  { name: 'Kopi', price: 2500, category: 'Kopi & Lainnya' }
];

// Map product names to high-quality matching Unsplash photos
export const getProductImage = (name: string): string => {
  const lower = name.toLowerCase();
  if (lower.includes('sam soe') || lower.includes('234') || lower.includes('ji sam')) {
    return 'https://images.unsplash.com/photo-1542156822-6924d1a71aba?auto=format&fit=crop&q=80&w=120';
  }
  if (lower.includes('djarum') || lower.includes('76') || lower.includes('super') || lower.includes('clat')) {
    return 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=120';
  }
  if (lower.includes('marlboro') || lower.includes('magnum') || lower.includes('mild')) {
    return 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=120';
  }
  if (lower.includes('kopi') || lower.includes('coffee') || lower.includes('espresso')) {
    return 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=120';
  }
  if (lower.includes('teh') || lower.includes('tea')) {
    return 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&q=80&w=120';
  }
  if (lower.includes('susu') || lower.includes('milk')) {
    return 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=120';
  }
  if (lower.includes('mie') || lower.includes('noodle')) {
    return 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&q=80&w=120';
  }
  return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=120'; // warung groceries
};

interface DashboardViewProps {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  debts: Debt[];
  setDebts: React.Dispatch<React.SetStateAction<Debt[]>>;
  loans: Loan[];
  ppobBalance: number;
  onNavigate: (page: string) => void;
  onSimulateSale: () => void;
  resetAllData: () => void;
  onAddLoan?: (loan: Omit<Loan, 'id' | 'status' | 'dateAdded' | 'monthlyInstallment' | 'dueDate'>) => void;
}

export default function DashboardView({
  customers,
  setCustomers,
  products,
  setProducts,
  transactions,
  setTransactions,
  debts,
  setDebts,
  loans,
  ppobBalance,
  onNavigate,
  onSimulateSale,
  resetAllData,
  onAddLoan
}: DashboardViewProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Custom payment modal states
  const [paymentCustomer, setPaymentCustomer] = useState<Customer | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  // Confirmation modal states for adding custom product debt
  const [itemToAddCustomer, setItemToAddCustomer] = useState<Customer | null>(null);
  const [itemToAddName, setItemToAddName] = useState('');
  const [itemToAddPrice, setItemToAddPrice] = useState<number>(0);
  const [itemToAddQty, setItemToAddQty] = useState<number>(1);

  // Quick product count selector per customer
  const [selectedQty, setSelectedQty] = useState<Record<string, number>>({});

  // iPhone-style Bottom-Sheet Product Add Modal States
  const [addingProductForCustomer, setAddingProductForCustomer] = useState<Customer | null>(null);
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<'Rokok' | 'Kopi' | 'Mie' | 'Jajanan' | 'Dana Pinjam'>('Rokok');
  const [selectedModalProduct, setSelectedModalProduct] = useState<any | null>(null);
  const [modalQty, setModalQty] = useState<number>(1);
  const [loanAmount, setLoanAmount] = useState<string>('');
  const [loanTenor, setLoanTenor] = useState<number>(3);
  const [loanInterest, setLoanInterest] = useState<number>(10);

  // States for editing customer profile (avatar click)
  const [profileCustomer, setProfileCustomer] = useState<Customer | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [profileAvatarImage, setProfileAvatarImage] = useState('');
  const [profileAvatarColor, setProfileAvatarColor] = useState('');

  const handleOpenProfileModal = (customer: Customer) => {
    setProfileCustomer(customer);
    setProfileName(customer.name);
    setProfilePhone(customer.phone || '');
    setProfileAvatar(customer.avatar || customer.name.substring(0, 2).toUpperCase());
    setProfileAvatarImage(customer.avatarImage || '');
    setProfileAvatarColor(customer.avatarColor || 'bg-slate-500 text-white');
  };

  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSuccessMessage('File avatar harus berupa gambar.');
      setTimeout(() => setSuccessMessage(null), 3000);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProfileAvatarImage(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveProfileImage = () => {
    setProfileAvatarImage('');
  };

  const renderCustomerAvatar = (
    customer: Pick<Customer, 'name' | 'avatar' | 'avatarImage' | 'avatarColor'>,
    sizeClass: string,
    textClass: string,
    shadowClass: string
  ) => {
    const initials = customer.avatar || customer.name.substring(0, 2).toUpperCase();
    return (
      <div className={`${sizeClass} rounded-full flex items-center justify-center overflow-hidden shrink-0 ${customer.avatarColor || 'bg-slate-500 text-white'} ${textClass} ${shadowClass}`}>
        {customer.avatarImage ? (
          <img
            src={customer.avatarImage}
            alt={customer.name}
            className="w-full h-full object-cover"
          />
        ) : (
          initials
        )}
      </div>
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileCustomer) return;
    const updated = customers.map(c => {
      if (c.id === profileCustomer.id) {
        return {
          ...c,
          name: profileName,
          phone: profilePhone,
          avatar: profileAvatar,
          avatarImage: profileAvatarImage,
          avatarColor: profileAvatarColor
        };
      }
      return c;
    });
    setCustomers(updated);
    localStorage.setItem('marstore_customers', JSON.stringify(updated));
    setProfileCustomer(null);
    setSuccessMessage(`Profil ${profileName} berhasil diupdate!`);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Dynamic quick-add product list configurations
  const [customQuickProducts, setCustomQuickProducts] = useState<{name: string, price: number, category: string}[]>(() => {
    const saved = localStorage.getItem('marstore_quick_products');
    return saved ? JSON.parse(saved) : [];
  });
  const [isProductSettingsOpen, setIsProductSettingsOpen] = useState(false);
  const [newQuickName, setNewQuickName] = useState('');
  const [newQuickPrice, setNewQuickPrice] = useState('');
  const [newQuickCategory, setNewQuickCategory] = useState<'Rokok' | 'Kopi & Lainnya'>('Rokok');

  // Combined quick-add products
  const allQuickProducts = [
    ...QUICK_PRODUCTS,
    ...customQuickProducts
  ];

  // Helper to compute debt age in days relative to current date (2026-07-06)
  const getDebtAgeInDays = (dateAddedStr: string) => {
    try {
      if (!dateAddedStr) return 0;
      const cleanDate = dateAddedStr.split(' ')[0];
      const addedDate = new Date(cleanDate);
      const currentDate = new Date('2026-07-06');
      const diffTime = currentDate.getTime() - addedDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      return diffDays < 0 ? 0 : diffDays;
    } catch (e) {
      return 0;
    }
  };

  // Helper to compute dynamic interest based on age of unpaid debts (10% on 7 days, 20% on 14 days)
  const getDebtInterestDetails = (customer: Customer) => {
    const unpaidDebts = debts.filter(d => d.customerId === customer.id && d.status !== 'Paid');
    let totalInterest = 0;
    const breakdown: string[] = [];

    unpaidDebts.forEach(d => {
      const days = getDebtAgeInDays(d.dateAdded || d.dueDate);
      let interestRate = 0;
      let interestAmt = 0;
      
      if (days >= 14) {
        interestRate = 20;
        interestAmt = Math.round(d.amount * 0.20);
      } else if (days >= 7) {
        interestRate = 10;
        interestAmt = Math.round(d.amount * 0.10);
      }
      
      if (interestAmt > 0) {
        totalInterest += interestAmt;
        breakdown.push(`Bunga ${interestRate}% (${days} hari): +${formatRupiah(interestAmt)}`);
      }
    });

    return { totalInterest, breakdown, count: unpaidDebts.length };
  };

  // Helper to send detailed bill breakdown via WhatsApp click
  const handleSendWhatsAppBill = (customer: Customer) => {
    const unpaidDebts = debts.filter(d => d.customerId === customer.id && d.status !== 'Paid');
    const interestDetails = getDebtInterestDetails(customer);
    const totalWithInterest = customer.totalDebt + interestDetails.totalInterest;

    let itemsBreakdown = '';
    if (unpaidDebts.length > 0) {
      itemsBreakdown = unpaidDebts.map((d, i) => {
        const days = getDebtAgeInDays(d.dateAdded);
        const interestStr = days >= 14 ? ' (Bunga 20% >14hr)' : days >= 7 ? ' (Bunga 10% >7hr)' : '';
        return `• ${d.id}: *${formatRupiah(d.amount)}* (Tgl: ${d.dateAdded}${interestStr})`;
      }).join('\n');
    } else {
      itemsBreakdown = `• Sisa Piutang Berjalan: *${formatRupiah(customer.totalDebt)}*`;
    }

    let interestMsg = '';
    if (interestDetails.totalInterest > 0) {
      interestMsg = `\nTotal Pokok: ${formatRupiah(customer.totalDebt)}\nTotal Bunga Pinjaman: ${formatRupiah(interestDetails.totalInterest)}\n`;
    }

    const message = `*TAGIHAN PIUTANG DIGITAL - MARSTORE* 🏪\n\nHalo Kak *${customer.name}*,\nBerikut rincian sisa tagihan belanja Anda:\n\n${itemsBreakdown}\n${interestMsg}\n*TOTAL HARUS DIBAYAR: ${formatRupiah(totalWithInterest)}*\n\nMohon untuk segera melakukan pelunasan atau pembayaran cicilan di ruko MarStore. Terima kasih atas kepercayaan Anda! 🙏`;
    
    const cleanPhone = customer.phone && customer.phone !== '-' ? customer.phone.replace(/[^0-9]/g, '') : '';
    let formattedPhone = cleanPhone;
    if (cleanPhone.startsWith('08')) {
      formattedPhone = '628' + cleanPhone.substring(2);
    }

    const url = formattedPhone 
      ? `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(message)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
      
    window.open(url, '_blank');
  };

  // Filter registered names to show (e.g. Hadi, Asep, Ferry, Opik, Maris, etc.)
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Total metrics
  const totalOutstandingDebt = customers.reduce((sum, c) => sum + c.totalDebt, 0);
  const totalTransactionsCount = transactions.length;

  // Add a product debt directly to a customer (supports customizable name, price, and qty)
  const handleAddProductDebt = (customer: Customer, productName: string, price: number, qty: number) => {
    const totalCost = price * qty;

    // Update customer debt state
    const updatedCustomers = customers.map((c) => {
      if (c.id === customer.id) {
        return {
          ...c,
          totalDebt: c.totalDebt + totalCost,
          totalSpent: c.totalSpent + totalCost,
          lastTransactionDate: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
      }
      return c;
    });

    // Deduct stock if product exists in products database
    const matchedProductInDB = products.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
    if (matchedProductInDB) {
      const updatedProducts = products.map(p => {
        if (p.id === matchedProductInDB.id) {
          return { ...p, stock: Math.max(0, p.stock - qty) };
        }
        return p;
      });
      setProducts(updatedProducts);
      localStorage.setItem('marstore_products', JSON.stringify(updatedProducts));
    }

    // Create outstanding debt document
    const newDebt: Debt = {
      id: `DEBT-${Math.floor(Math.random() * 9000 + 1000)}`,
      customerId: customer.id,
      customerName: customer.name,
      amount: totalCost,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days credit
      status: 'Unpaid',
      dateAdded: new Date().toISOString().split('T')[0]
    };

    // Record Transaction
    const newTx: Transaction = {
      id: `TRX-${Math.floor(Math.random() * 9000 + 1000)}`,
      customerId: customer.id,
      customerName: customer.name,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      itemsCount: qty,
      total: totalCost,
      paymentMethod: 'Credit',
      status: 'Completed',
      type: 'POS',
      details: `Ditambah manual: ${productName} (x${qty})`
    };

    setCustomers(updatedCustomers);
    localStorage.setItem('marstore_customers', JSON.stringify(updatedCustomers));

    setDebts([newDebt, ...debts]);
    localStorage.setItem('marstore_debts', JSON.stringify([newDebt, ...debts]));

    setTransactions([newTx, ...transactions]);
    localStorage.setItem('marstore_transactions', JSON.stringify([newTx, ...transactions]));

    // Reset qty selector
    setSelectedQty(prev => ({ ...prev, [customer.id]: 1 }));

    setSuccessMessage(`Berhasil menambahkan ${qty}x ${productName} (Senilai ${formatRupiah(totalCost)}) ke catatan ${customer.name}.`);
    
    // Close confirmation modal
    setItemToAddCustomer(null);
    
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  // Initiate confirmation modal flow
  const initiateAddProduct = (customer: Customer, initialName: string, initialPrice: number) => {
    setItemToAddCustomer(customer);
    setItemToAddName(initialName);
    setItemToAddPrice(initialPrice);
    setItemToAddQty(selectedQty[customer.id] || 1);
  };

  // Process manual cash payment/installment
  const handleProcessPayment = (custId: string, amount: number, skipConfirm = false) => {
    const activeCust = customers.find(c => c.id === custId);
    if (!skipConfirm) {
      const isConfirmed = window.confirm(
        `KONFIRMASI PEMBAYARAN CICILAN\n\nPelanggan: ${activeCust?.name || 'Pelanggan'}\nNominal: ${formatRupiah(amount)}\n\nApakah nominal ini sudah benar?`
      );
      if (!isConfirmed) return;
    }

    const updatedCustomers = customers.map((c) => {
      if (c.id === custId) {
        return {
          ...c,
          totalDebt: Math.max(0, c.totalDebt - amount)
        };
      }
      return c;
    });

    // Create payment transaction
    const paymentTx: Transaction = {
      id: `TRX-${Math.floor(Math.random() * 9000 + 1000)}`,
      customerId: custId,
      customerName: activeCust ? activeCust.name : 'Pelanggan',
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      itemsCount: 0,
      total: amount,
      paymentMethod: 'Cash',
      status: 'Completed',
      type: 'Debt_Payment',
      details: `Pembayaran cicilan piutang dari Dashboard Cepat`
    };

    // Deduct debts list
    let remainingPayment = amount;
    const updatedDebts = debts.map((d) => {
      if (d.customerId === custId && d.status !== 'Paid' && remainingPayment > 0) {
        const deduct = Math.min(d.amount, remainingPayment);
        remainingPayment -= deduct;
        const nextAmount = d.amount - deduct;
        return {
          ...d,
          amount: nextAmount,
          status: nextAmount <= 0 ? 'Paid' as const : d.status
        };
      }
      return d;
    });

    setCustomers(updatedCustomers);
    localStorage.setItem('marstore_customers', JSON.stringify(updatedCustomers));

    setDebts(updatedDebts);
    localStorage.setItem('marstore_debts', JSON.stringify(updatedDebts));

    setTransactions([paymentTx, ...transactions]);
    localStorage.setItem('marstore_transactions', JSON.stringify([paymentTx, ...transactions]));

    setSuccessMessage(`Pembayaran berhasil! Memproses pembayaran senilai ${formatRupiah(amount)} untuk ${activeCust?.name}.`);
    setPaymentCustomer(null);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  // Fully settle/lunas everything for a customer in 1-click
  const handleSetFullyPaid = (customer: Customer, totalWithInterest: number) => {
    if (totalWithInterest <= 0) return;
    
    const confirmSettle = window.confirm(`Apakah Anda yakin ingin menyatakan Lunas seluruh sisa hutang ${customer.name} sebesar ${formatRupiah(totalWithInterest)} (termasuk bunga)?`);
    if (confirmSettle) {
      handleProcessPayment(customer.id, totalWithInterest, true);
    }
  };

  const handleOpenPaymentModal = (customer: Customer, totalWithInterest: number) => {
    setPaymentCustomer(customer);
    setPaymentAmount(String(totalWithInterest));
  };

  const updateCardQty = (customerId: string, delta: number) => {
    setSelectedQty(prev => {
      const current = prev[customerId] || 1;
      const next = current + delta;
      return { ...prev, [customerId]: next <= 1 ? 1 : next };
    });
  };

  const handleAddQuickProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuickName || !newQuickPrice) return;
    
    const priceNum = Number(newQuickPrice);
    const newItem = {
      name: newQuickName,
      price: priceNum,
      category: newQuickCategory
    };
    
    const updatedList = [...customQuickProducts, newItem];
    setCustomQuickProducts(updatedList);
    localStorage.setItem('marstore_quick_products', JSON.stringify(updatedList));
    
    // Also add to global products list
    const newGlobalItem: Product = {
      id: `PRD-${Math.floor(Math.random() * 90000 + 10000)}`,
      code: Math.floor(Math.random() * 9000000000000 + 1000000000000).toString(),
      name: newQuickName,
      category: newQuickCategory,
      price: priceNum,
      costPrice: Math.round(priceNum * 0.8),
      stock: 50,
      unit: 'Pcs'
    };
    setProducts([newGlobalItem, ...products]);
    localStorage.setItem('marstore_products', JSON.stringify([newGlobalItem, ...products]));
    
    setNewQuickName('');
    setNewQuickPrice('');
    setSuccessMessage(`Berhasil menambahkan produk "${newQuickName}" senilai ${formatRupiah(priceNum)}!`);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Mini Overview Widget Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-[18px] border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Sisa Piutang</span>
            <span className="text-sm font-black font-mono text-slate-800">{formatRupiah(totalOutstandingDebt)}</span>
          </div>
          <div className="p-2 bg-amber-50 rounded-xl text-amber-600">
            <CreditCard size={16} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-[18px] border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Anggota Terdaftar</span>
            <span className="text-sm font-black font-mono text-slate-800">{customers.length} Akun</span>
          </div>
          <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
            <Users size={16} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-[18px] border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Log Transaksi POS</span>
            <span className="text-sm font-black font-mono text-slate-800">{totalTransactionsCount} Invoice</span>
          </div>
          <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
            <Clock size={16} />
          </div>
        </div>
      </div>

      {/* Interactive Calendar & Saturday Billing Notifications */}
      <CalendarWidget customers={customers} onSendBill={handleSendWhatsAppBill} />

      {/* Success Notification Alert */}
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-50 border border-emerald-200/50 rounded-2xl text-emerald-800 text-xs font-bold flex items-center justify-between gap-3 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <UserCheck size={16} className="text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="text-emerald-600 hover:text-emerald-800">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Header toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-[18px] border border-slate-100 shadow-xs">
        <div className="relative w-full">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama pelanggan terdaftar (Hadi, Asep, Ferry, Opik, Maris)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100/80 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 text-slate-700"
          />
        </div>
        
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={() => setIsProductSettingsOpen(!isProductSettingsOpen)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border ${
              isProductSettingsOpen 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                : 'bg-slate-50 border-slate-200/50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Settings size={14} />
            Pengaturan Produk
          </button>
        </div>
      </div>

      {/* Collapsable Dynamic Product Adding Form */}
      <AnimatePresence>
        {isProductSettingsOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form 
              onSubmit={handleAddQuickProduct}
              className="bg-white border border-emerald-100/60 p-4 rounded-[22px] shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-800 flex items-center gap-2">
                  <Settings size={14} className="text-emerald-600" />
                  Tambah Produk Cepat Ritel & Kopi
                </h4>
                {customQuickProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomQuickProducts([]);
                      localStorage.removeItem('marstore_quick_products');
                    }}
                    className="text-[10px] text-rose-600 font-extrabold hover:underline"
                  >
                    Hapus Produk Kustom
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nama Produk Baru</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Dunhill Mild 16..."
                    value={newQuickName}
                    onChange={(e) => setNewQuickName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 text-slate-700"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Harga Jual Satuan (IDR)</label>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 35000..."
                    value={newQuickPrice}
                    onChange={(e) => setNewQuickPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-mono font-bold focus:ring-1 focus:ring-emerald-500 text-slate-700"
                  />
                  {newQuickPrice && (
                    <span className="text-[10px] text-emerald-600 font-bold block mt-0.5 font-mono">
                      Terformat: {formatRupiah(Number(newQuickPrice))}
                    </span>
                  )}
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Kategori Utama</label>
                  <select
                    value={newQuickCategory}
                    onChange={(e) => setNewQuickCategory(e.target.value as 'Rokok' | 'Kopi & Lainnya')}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Rokok">Rokok</option>
                    <option value="Kopi & Lainnya">Kopi & Lainnya</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsProductSettingsOpen(false)}
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl cursor-pointer flex items-center gap-1 shadow-sm shadow-emerald-600/10"
                >
                  <Plus size={14} />
                  Simpan Produk Baru
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REVOLUTIONARY SIMPLE INTERACTIVE CUSTOMER GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map((c) => {
          const isLunas = c.totalDebt <= 0;
          const interestDetails = getDebtInterestDetails(c);
          const totalWithInterest = c.totalDebt + interestDetails.totalInterest;

          return (
            <div 
              key={c.id} 
              className={`
                bg-white rounded-[20px] border p-4.5 flex flex-col justify-between min-h-[180px] h-auto transition-all duration-200 shadow-xs relative hover:shadow-md hover:border-slate-200/80
                ${isLunas 
                  ? 'border-emerald-100 bg-emerald-50/5' 
                  : 'border-slate-100'
                }
              `}
            >
              
              {/* Card Header Profile */}
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div 
                      onClick={() => handleOpenProfileModal(c)}
                      className="cursor-pointer hover:scale-105 active:scale-95 transition-all"
                      title="Klik untuk ubah profil, avatar & nomor WhatsApp"
                    >
                      {renderCustomerAvatar(c, 'w-11 h-11', 'text-xs font-black font-mono', 'shadow-inner')}
                    </div>
                    <div className="min-w-0">
                      <span className="text-sm font-black text-slate-800 block truncate leading-tight">{c.name}</span>
                      <span className="text-[10px] text-slate-400 block font-mono mt-0.5">ID: {c.id}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full inline-block border ${
                      isLunas 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : 'bg-rose-50 text-rose-700 border-rose-100'
                    }`}>
                      {isLunas ? 'Lunas ✓' : 'Belum Lunas'}
                    </span>
                  </div>
                </div>

                {/* Outstanding Debt Info */}
                <div className="mt-4 bg-slate-50/50 p-3 rounded-xl border border-slate-100/50 flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jumlah Hutang:</span>
                  <div className="text-right">
                    {isLunas ? (
                      <span className="text-xs font-black text-emerald-600 block font-mono">Rp 0 (Lunas)</span>
                    ) : (
                      <>
                        <span className="text-sm font-black font-mono text-rose-600 block">
                          {formatRupiah(totalWithInterest)}
                        </span>
                        {interestDetails.totalInterest > 0 && (
                          <span className="text-[8px] text-amber-600 block font-bold leading-tight mt-0.5">
                            (Termasuk Bunga)
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Tambah, Bayar, Tagih */}
              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100">
                <button
                  onClick={() => {
                    setAddingProductForCustomer(c);
                    setSelectedCategoryTab('Rokok');
                    setSelectedModalProduct(null);
                    setModalQty(1);
                    setLoanAmount('');
                  }}
                  className="py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-extrabold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs active:scale-95"
                >
                  <Plus size={11} />
                  Tambah
                </button>
                <button
                  disabled={isLunas}
                  onClick={() => handleOpenPaymentModal(c, totalWithInterest)}
                  className={`
                    py-2 text-[10px] font-extrabold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs active:scale-95
                    ${isLunas 
                      ? 'bg-slate-50 text-slate-300 cursor-not-allowed border border-slate-100' 
                      : 'bg-amber-600 hover:bg-amber-700 text-white'
                    }
                  `}
                >
                  <Coins size={11} />
                  Bayar
                </button>
                <button
                  disabled={isLunas}
                  onClick={() => handleSendWhatsAppBill(c)}
                  className={`
                    py-2 text-[10px] font-extrabold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95
                    ${isLunas 
                      ? 'bg-slate-50 text-slate-300 cursor-not-allowed border border-slate-100' 
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    }
                  `}
                >
                  <MessageCircle size={11} />
                  Tagih
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* QUICK PAYMENT MODAL DIALOG */}
      {paymentCustomer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <motion.div 
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl space-y-4 relative"
          >
            <button 
              onClick={() => setPaymentCustomer(null)}
              className="absolute top-4 right-4 p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            >
              <X size={16} />
            </button>

            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CreditCard size={18} className="text-amber-600" />
              Bayar Sisa Cicilan
            </h3>

            <div className="space-y-3.5">
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 p-3 rounded-xl">
                {renderCustomerAvatar(paymentCustomer, 'w-9 h-9', 'text-xs font-black', 'shadow-sm')}
                <div>
                  <span className="text-xs font-extrabold text-slate-800 block">{paymentCustomer.name}</span>
                  <span className="text-[10px] text-slate-400 block">Sisa Hutang: {formatRupiah(paymentCustomer.totalDebt)}</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Jumlah Pembayaran (IDR)</label>
                <input
                  type="number"
                  required
                  placeholder="Masukkan nominal pembayaran..."
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-amber-500 text-slate-700"
                />
                {paymentAmount && (
                  <span className="text-xs font-black text-emerald-600 block mt-1.5 font-mono">
                    Terformat: {formatRupiah(Number(paymentAmount))}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPaymentCustomer(null)}
                className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleProcessPayment(paymentCustomer.id, Number(paymentAmount))}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm shadow-emerald-600/10"
              >
                Bayar Sekarang
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* CONFIRM ADD ITEM TO LEDGER MODAL DIALOG */}
      {itemToAddCustomer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <motion.div 
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl space-y-4 relative"
          >
            <button 
              onClick={() => setItemToAddCustomer(null)}
              className="absolute top-4 right-4 p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            >
              <X size={16} />
            </button>

            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Sparkles size={18} className="text-emerald-600" />
              Konfirmasi Tambah Piutang
            </h3>

            <div className="space-y-3.5">
              {/* Customer summary */}
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 p-3 rounded-xl">
                {renderCustomerAvatar(itemToAddCustomer, 'w-9 h-9', 'text-xs font-black', 'shadow-sm')}
                <div>
                  <span className="text-xs font-extrabold text-slate-800 block">{itemToAddCustomer.name}</span>
                  <span className="text-[10px] text-slate-400 block">Sisa Hutang Saat Ini: {formatRupiah(itemToAddCustomer.totalDebt)}</span>
                </div>
              </div>

              {/* Editable Product Name */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nama Item (Bisa Dirubah)</label>
                <input
                  type="text"
                  required
                  placeholder="Nama item..."
                  value={itemToAddName}
                  onChange={(e) => setItemToAddName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Editable unit price */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Harga Satuan (IDR)</label>
                <input
                  type="number"
                  required
                  placeholder="Harga satuan..."
                  value={itemToAddPrice}
                  onChange={(e) => setItemToAddPrice(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Editable Qty */}
              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Kuantitas:</span>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setItemToAddQty(prev => Math.max(1, prev - 1))}
                    className="w-6 h-6 bg-white border border-slate-200 rounded-lg flex items-center justify-center font-bold text-xs hover:bg-slate-100 text-slate-600 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-mono text-xs font-extrabold text-slate-800">{itemToAddQty}</span>
                  <button 
                    onClick={() => setItemToAddQty(prev => prev + 1)}
                    className="w-6 h-6 bg-white border border-slate-200 rounded-lg flex items-center justify-center font-bold text-xs hover:bg-slate-100 text-slate-600 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Calculated Total Cost Preview */}
              <div className="bg-emerald-50/50 border border-emerald-100 p-3 rounded-xl flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-600">Total Tambah Piutang:</span>
                <span className="font-black font-mono text-emerald-700">{formatRupiah(itemToAddPrice * itemToAddQty)}</span>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setItemToAddCustomer(null)}
                className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleAddProductDebt(itemToAddCustomer, itemToAddName, itemToAddPrice, itemToAddQty)}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm shadow-emerald-600/10"
              >
                Konfirmasi Tambah
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* EDIT CUSTOMER PROFILE MODAL */}
      {profileCustomer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <motion.div 
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl space-y-4 relative"
          >
            <button 
              onClick={() => setProfileCustomer(null)}
              className="absolute top-4 right-4 p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            >
              <X size={16} />
            </button>

            <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
              <Users size={18} className="text-emerald-600" />
              Edit Profil Konsumen
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* Profile Preview */}
              <div className="flex flex-col items-center justify-center py-2 bg-slate-50 rounded-2xl border border-slate-100/50 gap-2">
                {renderCustomerAvatar(
                  {
                    name: profileName || profileCustomer?.name || 'Pelanggan',
                    avatar: profileAvatar || 'P',
                    avatarImage: profileAvatarImage,
                    avatarColor: profileAvatarColor
                  },
                  'w-14 h-14',
                  'text-lg font-black',
                  'shadow-md'
                )}
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Preview Avatar</span>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Upload Gambar Avatar</label>
                <label className="flex items-center justify-center gap-2 w-full bg-slate-50 border border-dashed border-slate-200 rounded-xl px-3 py-3 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors">
                  <ImagePlus size={14} />
                  <span>{profileAvatarImage ? 'Ganti Foto Avatar' : 'Pilih Foto Avatar'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfileImageChange}
                    className="hidden"
                  />
                </label>
                {profileAvatarImage && (
                  <button
                    type="button"
                    onClick={handleRemoveProfileImage}
                    className="mt-2 text-[10px] font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    Hapus foto avatar
                  </button>
                )}
              </div>

              {/* Name field */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  placeholder="Ketik nama konsumen..."
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold focus:ring-1 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              {/* Phone / WhatsApp field */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nomor WhatsApp *</label>
                <div className="relative">
                  <Smartphone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 0812345678"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-9 pr-3 py-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-emerald-500 text-slate-800"
                  />
                </div>
              </div>

              {/* Change Avatar Text / Emoji */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Inisial / Emoji Avatar (1-2 Huruf)</label>
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Contoh: HD atau 👨"
                  value={profileAvatar}
                  onChange={(e) => setProfileAvatar(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              {/* Change Avatar Color selection */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Pilih Warna Background</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'bg-emerald-600 text-white',
                    'bg-indigo-600 text-white',
                    'bg-purple-600 text-white',
                    'bg-rose-600 text-white',
                    'bg-amber-500 text-slate-900',
                    'bg-blue-600 text-white',
                    'bg-slate-700 text-white',
                    'bg-pink-600 text-white'
                  ].map((colorClass) => (
                    <button
                      key={colorClass}
                      type="button"
                      onClick={() => setProfileAvatarColor(colorClass)}
                      className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer ${
                        profileAvatarColor === colorClass ? 'border-slate-800 scale-110 shadow-sm' : 'border-transparent hover:scale-105'
                      } ${colorClass.split(' ')[0]}`}
                      title={colorClass}
                    />
                  ))}
                </div>
              </div>

              {/* Modal controls */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setProfileCustomer(null)}
                  className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* IPHONE-STYLE ADD PRODUCT / DANA PINJAM MODAL */}
      {addingProductForCustomer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
          <motion.div
            initial={{ y: "100%", scale: 1 }}
            animate={{ y: 0, scale: 1 }}
            className="bg-white rounded-t-[32px] sm:rounded-[28px] max-w-lg w-full shadow-2xl p-6 space-y-5 relative max-h-[90vh] sm:max-h-[85vh] overflow-y-auto"
          >
            {/* Grab handle for touch layout */}
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden -mt-2 mb-4" />

            <button
              onClick={() => setAddingProductForCustomer(null)}
              className="absolute top-5 right-5 p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div>
              <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
                <ShoppingCart size={20} className="text-emerald-600" />
                Tambah Hutang / Pinjaman
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-1">
                Pelanggan: <span className="font-extrabold text-slate-700">{addingProductForCustomer.name}</span>
              </p>
            </div>

            {/* iOS style segmented category control */}
            <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-5 gap-0.5 text-center">
              {(['Rokok', 'Kopi', 'Mie', 'Jajanan', 'Dana Pinjam'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategoryTab(cat);
                    setSelectedModalProduct(null);
                    setModalQty(1);
                  }}
                  className={`py-2 text-[10px] font-extrabold rounded-lg transition-all cursor-pointer ${
                    selectedCategoryTab === cat
                      ? 'bg-white text-slate-800 shadow-xs'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {cat === 'Dana Pinjam' ? 'Pinjaman' : cat}
                </button>
              ))}
            </div>

            {/* Product selection pane */}
            <div className="space-y-4">
              {selectedCategoryTab !== 'Dana Pinjam' ? (
                <>
                  <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                    {((selectedCategoryTab === 'Rokok'
                      ? [
                          { name: 'Dji Sam Soe', price: 23000 },
                          { name: 'Djarum 76', price: 18000 },
                          { name: 'Djam Cklat', price: 19000 },
                          { name: '234 Silver', price: 19000 },
                          { name: 'Djm Super', price: 28000 },
                          { name: 'Magnum Fl', price: 29000 },
                          { name: 'Marlboro', price: 41000 }
                        ]
                      : selectedCategoryTab === 'Kopi'
                      ? [
                          { name: 'Kopi Hitam Panas', price: 2500 },
                          { name: 'Kopi Torabika Duo', price: 3000 },
                          { name: 'Kopi Good Day', price: 3500 },
                          { name: 'Kopi Kapal Api', price: 14500 }
                        ]
                      : selectedCategoryTab === 'Mie'
                      ? [
                          { name: 'Indomie Goreng', price: 3100 },
                          { name: 'Indomie Soto', price: 3100 },
                          { name: 'Pop Mie Cup', price: 6500 }
                        ]
                      : [
                          { name: 'Beng-Beng', price: 2500 },
                          { name: 'Chiki Balls', price: 2000 },
                          { name: 'Biskuat', price: 1500 },
                          { name: 'Wafer Tango', price: 2500 }
                        ]
                    )).map((item) => (
                      <button
                        key={item.name}
                        onClick={() => {
                          setSelectedModalProduct(item);
                          setModalQty(1);
                        }}
                        className={`p-3 border text-left rounded-2xl transition-all flex flex-col justify-between h-[80px] cursor-pointer ${
                          selectedModalProduct?.name === item.name
                            ? 'border-emerald-500 bg-emerald-50/10 shadow-xs'
                            : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-[11px] font-black text-slate-700 block truncate">{item.name}</span>
                        <span className="text-[10px] font-mono font-bold text-slate-400 block mt-1">
                          {formatRupiah(item.price)}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Quantity Stepper (only visible if product is selected) */}
                  {selectedModalProduct && (
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50 flex items-center justify-between animate-fadeIn">
                      <div>
                        <span className="text-xs font-black text-slate-800 block">{selectedModalProduct.name}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          {formatRupiah(selectedModalProduct.price)} x {modalQty}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setModalQty(prev => Math.max(1, prev - 1))}
                          className="w-8 h-8 bg-white border border-slate-200 rounded-xl flex items-center justify-center font-bold text-sm hover:bg-slate-100 text-slate-600 cursor-pointer shadow-xs active:scale-90"
                        >
                          -
                        </button>
                        <span className="font-mono text-sm font-black text-slate-800 w-4 text-center">{modalQty}</span>
                        <button
                          onClick={() => setModalQty(prev => prev + 1)}
                          className="w-8 h-8 bg-white border border-slate-200 rounded-xl flex items-center justify-center font-bold text-sm hover:bg-slate-100 text-slate-600 cursor-pointer shadow-xs active:scale-90"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Add Debt Action */}
                  <button
                    disabled={!selectedModalProduct}
                    onClick={() => {
                      if (!selectedModalProduct) return;
                      handleAddProductDebt(
                        addingProductForCustomer,
                        selectedModalProduct.name,
                        selectedModalProduct.price,
                        modalQty
                      );
                      setAddingProductForCustomer(null);
                      setSuccessMessage(`Hutang ${selectedModalProduct.name} (${modalQty}x) berhasil ditambahkan ke ${addingProductForCustomer.name}!`);
                      setTimeout(() => setSuccessMessage(null), 3500);
                    }}
                    className={`w-full py-3.5 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer ${
                      selectedModalProduct
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/10'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/50'
                    }`}
                  >
                    <Plus size={14} />
                    {selectedModalProduct
                      ? `Tambahkan Hutang • ${formatRupiah(selectedModalProduct.price * modalQty)}`
                      : 'Pilih Produk Terlebih Dahulu'}
                  </button>
                </>
              ) : (
                /* DANA PINJAM MODE */
                <div className="space-y-4 animate-fadeIn">
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nominal Pinjaman Tunai (IDR)</label>
                      <input
                        type="number"
                        placeholder="Contoh: 500000"
                        value={loanAmount}
                        onChange={(e) => setLoanAmount(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Tenor (Bulan)</label>
                        <select
                          value={loanTenor}
                          onChange={(e) => setLoanTenor(Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold focus:ring-1 focus:ring-emerald-500 text-slate-800"
                        >
                          <option value={1}>1 Bulan</option>
                          <option value={3}>3 Bulan</option>
                          <option value={6}>6 Bulan</option>
                          <option value={12}>12 Bulan</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Bunga Bulanan (%)</label>
                        <input
                          type="number"
                          placeholder="Bunga %"
                          value={loanInterest}
                          onChange={(e) => setLoanInterest(Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-emerald-500 text-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Calculations breakdown card */}
                  {Number(loanAmount) > 0 && (
                    <div className="bg-slate-50 border border-slate-100/50 p-4 rounded-2xl text-[11px] font-semibold text-slate-600 space-y-1.5 font-mono animate-fadeIn">
                      <div className="flex justify-between">
                        <span>Pokok Pinjaman:</span>
                        <span className="font-bold text-slate-800">{formatRupiah(Number(loanAmount))}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Bunga Bulanan ({loanInterest}%):</span>
                        <span className="font-bold text-amber-600">+{formatRupiah(Number(loanAmount) * (loanInterest / 100))}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Bunga ({loanTenor} Bln):</span>
                        <span className="font-bold text-amber-600">+{formatRupiah(Number(loanAmount) * (loanInterest / 100) * loanTenor)}</span>
                      </div>
                      <div className="border-t border-slate-200/60 my-1 pt-1.5 flex justify-between text-xs font-black">
                        <span className="text-slate-800">Total Pengembalian:</span>
                        <span className="text-rose-600 font-bold">
                          {formatRupiah(Number(loanAmount) + (Number(loanAmount) * (loanInterest / 100) * loanTenor))}
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] text-emerald-600 font-bold">
                        <span>Cicilan Bulanan:</span>
                        <span>
                          {formatRupiah(Math.round((Number(loanAmount) + (Number(loanAmount) * (loanInterest / 100) * loanTenor)) / loanTenor))} / Bln
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Add Loan Action */}
                  <button
                    disabled={!loanAmount || Number(loanAmount) <= 0}
                    onClick={() => {
                      const amountNum = Number(loanAmount);
                      if (amountNum <= 0) return;

                      const interestTotal = amountNum * (loanInterest / 100) * loanTenor;
                      const finalTotalWithInterest = amountNum + interestTotal;

                      // 1. Add loan as a cash loan item inside standard debt
                      handleAddProductDebt(
                        addingProductForCustomer,
                        `Pinjaman Kas ${formatRupiah(amountNum)} (${loanTenor} Bln)`,
                        finalTotalWithInterest,
                        1
                      );

                      // 2. Dispatch the core manual loan record
                      if (onAddLoan) {
                        onAddLoan({
                          customerId: addingProductForCustomer.id,
                          customerName: addingProductForCustomer.name,
                          amount: amountNum,
                          interestRate: loanInterest,
                          tenorMonths: loanTenor,
                        });
                      }

                      setAddingProductForCustomer(null);
                      setSuccessMessage(`Disbursment Dana Pinjam ${formatRupiah(amountNum)} berhasil dicairkan ke ${addingProductForCustomer.name}!`);
                      setTimeout(() => setSuccessMessage(null), 3500);
                    }}
                    className={`w-full py-3.5 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer ${
                      loanAmount && Number(loanAmount) > 0
                        ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/10'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/50'
                    }`}
                  >
                    <Coins size={14} />
                    {loanAmount && Number(loanAmount) > 0
                      ? `Cairkan Dana Pinjaman • ${formatRupiah(Number(loanAmount))}`
                      : 'Masukkan Nominal Pinjaman'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
