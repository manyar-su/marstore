import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardView from './components/DashboardView';
import CustomerView from './components/CustomerView';
import CashierView from './components/CashierView';
import ProductView from './components/ProductView';
import OtherViews from './components/OtherViews';
import PhotoLedgerView from './components/PhotoLedgerView';

import { 
  Customer, 
  Product, 
  Transaction, 
  Debt, 
  Loan, 
  PPOBProduct, 
  PPOBTransaction, 
  Expense, 
  Supplier, 
  User,
  Note
} from './types';

import { 
  mockCustomers, 
  mockProducts, 
  mockTransactions, 
  mockDebts, 
  mockLoans, 
  mockPPOBProducts, 
  mockPPOBTransactions, 
  mockExpenses, 
  mockSuppliers, 
  mockUsers 
} from './mockData';

export default function App() {
  
  // ----------------------------------------------------
  // NAVIGATION & UI STATE
  // ----------------------------------------------------
  const [activePage, setActivePage] = useState<string>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // ----------------------------------------------------
  // BUSINESS DATA STATES
  // ----------------------------------------------------
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [ppobTransactions, setPpobTransactions] = useState<PPOBTransaction[]>([]);
  const [ppobBalance, setPpobBalance] = useState<number>(5000000);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  // ----------------------------------------------------
  // DATA STORAGE LIFECYCLE (SYNC ON LOAD)
  // ----------------------------------------------------
  useEffect(() => {
    // Load from localStorage or fallback to high-fidelity mock data
    const getLocal = <T,>(key: string, fallback: T): T => {
      const stored = localStorage.getItem(`marstore_${key}`);
      return stored ? JSON.parse(stored) : fallback;
    };

    setCustomers(getLocal('customers', mockCustomers));
    setProducts(getLocal('products', mockProducts));
    setTransactions(getLocal('transactions', mockTransactions));
    setDebts(getLocal('debts', mockDebts));
    setLoans(getLocal('loans', mockLoans));
    setPpobTransactions(getLocal('ppob_transactions', mockPPOBTransactions));
    setPpobBalance(getLocal('ppob_balance', 5000000));
    setExpenses(getLocal('expenses', mockExpenses));
    setSuppliers(getLocal('suppliers', mockSuppliers));
    setUsers(getLocal('users', mockUsers));

    const fallbackNotes: Note[] = [
      {
        id: 'NOTE-1',
        title: 'Pengingat Sabtu',
        content: 'Cek tagihan mingguan Hadi dan Opik setiap Sabtu sore.',
        date: '2026-07-06'
      },
      {
        id: 'NOTE-2',
        title: 'Inventori Kopi',
        content: 'Kopi Kapal Api sachet hampir habis, segera order dari supplier.',
        date: '2026-07-05'
      }
    ];
    setNotes(getLocal('notes', fallbackNotes));

    const isCollapsed = localStorage.getItem('marstore_sidebar_collapsed') === 'true';
    setIsSidebarCollapsed(isCollapsed);
  }, []);

  const saveCollapsed = (val: boolean) => {
    setIsSidebarCollapsed(val);
    localStorage.setItem('marstore_sidebar_collapsed', String(val));
  };

  // ----------------------------------------------------
  // BUSINESS OPERATIONS & ACTIONS
  // ----------------------------------------------------
  
  // Register customer
  const handleAddCustomer = (newCustData: Omit<Customer, 'id' | 'totalSpent' | 'totalDebt' | 'joinedDate' | 'lastTransactionDate'>) => {
    const newCustomer: Customer = {
      ...newCustData,
      id: `CUST-${Math.floor(Math.random() * 9000 + 1000)}`,
      totalSpent: 0,
      totalDebt: 0,
      joinedDate: new Date().toISOString().split('T')[0],
      lastTransactionDate: '-'
    };
    const updated = [newCustomer, ...customers];
    setCustomers(updated);
    localStorage.setItem('marstore_customers', JSON.stringify(updated));
  };

  // Settle or Pay Outstanding Debt
  const handlePayDebt = (customerId: string, amount: number) => {
    const updatedCustomers = customers.map((c: Customer) => {
      if (c.id === customerId) {
        return {
          ...c,
          totalDebt: Math.max(0, c.totalDebt - amount)
        };
      }
      return c;
    });

    // Create a new Transaction record for debt payment
    const activeCust = customers.find(c => c.id === customerId);
    const paymentTx: Transaction = {
      id: `TRX-${Math.floor(Math.random() * 9000 + 1000)}`,
      customerId,
      customerName: activeCust ? activeCust.name : 'Pelanggan',
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      itemsCount: 0,
      total: amount,
      paymentMethod: 'Cash',
      status: 'Completed',
      type: 'Debt_Payment',
      details: `Pembayaran cicilan piutang`
    };

    // Update active debt records matching this customer
    const updatedDebts = debts.map((d: Debt) => {
      if (d.customerId === customerId && d.status !== 'Paid') {
        const remainingToDeduct = Math.min(d.amount, amount);
        const newAmount = d.amount - remainingToDeduct;
        return {
          ...d,
          amount: newAmount,
          status: newAmount <= 0 ? 'Paid' as const : d.status
        };
      }
      return d;
    });

    const updatedTransactions = [paymentTx, ...transactions];

    setCustomers(updatedCustomers);
    localStorage.setItem('marstore_customers', JSON.stringify(updatedCustomers));

    setDebts(updatedDebts);
    localStorage.setItem('marstore_debts', JSON.stringify(updatedDebts));

    setTransactions(updatedTransactions);
    localStorage.setItem('marstore_transactions', JSON.stringify(updatedTransactions));
  };

  // Add Manual Debt
  const handleAddDebt = (newDebtData: Omit<Debt, 'id' | 'status' | 'dateAdded'>) => {
    const newDebt: Debt = {
      ...newDebtData,
      id: `DEBT-${Math.floor(Math.random() * 9000 + 1000)}`,
      status: 'Unpaid',
      dateAdded: new Date().toISOString().split('T')[0]
    };
    
    // Increase customer totalDebt state
    const updatedCustomers = customers.map((c: Customer) => {
      if (c.id === newDebtData.customerId) {
        return { ...c, totalDebt: c.totalDebt + newDebtData.amount };
      }
      return c;
    });

    const nextDebts = [newDebt, ...debts];
    setDebts(nextDebts);
    localStorage.setItem('marstore_debts', JSON.stringify(nextDebts));

    setCustomers(updatedCustomers);
    localStorage.setItem('marstore_customers', JSON.stringify(updatedCustomers));
  };

  // Add Manual Loan (Dana Pinjam)
  const handleAddLoan = (newLoanData: Omit<Loan, 'id' | 'status' | 'dateAdded' | 'monthlyInstallment' | 'dueDate'>) => {
    // Math installment
    let monthlyInstallment = 0;
    let dueDate = '';
    
    if (newLoanData.tenorMonths === 0.25) {
      // 1 Minggu duration
      const totalPrincipalWithInterest = newLoanData.amount + (newLoanData.amount * (newLoanData.interestRate / 100));
      monthlyInstallment = Math.round(totalPrincipalWithInterest);
      
      // Calculate next Saturday
      const today = new Date();
      const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
      let daysToSaturday = 6 - currentDay;
      if (daysToSaturday <= 0) {
        daysToSaturday += 7; // Next Saturday
      }
      const nextSaturday = new Date(Date.now() + daysToSaturday * 24 * 60 * 60 * 1000);
      dueDate = nextSaturday.toISOString().split('T')[0];
    } else {
      const totalPrincipalWithInterest = newLoanData.amount + (newLoanData.amount * (newLoanData.interestRate / 100) * newLoanData.tenorMonths);
      monthlyInstallment = Math.round(totalPrincipalWithInterest / newLoanData.tenorMonths);
      dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 30 days
    }
    
    const newLoan: Loan = {
      ...newLoanData,
      id: `LOAN-${Math.floor(Math.random() * 9000 + 1000)}`,
      monthlyInstallment,
      dueDate,
      status: 'Active',
      dateAdded: new Date().toISOString().split('T')[0]
    };

    // record transaction for disbursement
    const disbursementTx: Transaction = {
      id: `TRX-${Math.floor(Math.random() * 9000 + 1000)}`,
      customerId: newLoanData.customerId,
      customerName: newLoanData.customerName,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      itemsCount: 0,
      total: newLoanData.amount,
      paymentMethod: 'Transfer',
      status: 'Completed',
      type: 'Dana Pinjam',
      details: `Pencairan dana pinjaman kas ruko`
    };

    const nextLoans = [newLoan, ...loans];
    setLoans(nextLoans);
    localStorage.setItem('marstore_loans', JSON.stringify(nextLoans));

    const nextTransactions = [disbursementTx, ...transactions];
    setTransactions(nextTransactions);
    localStorage.setItem('marstore_transactions', JSON.stringify(nextTransactions));
  };

  // ----------------------------------------------------
  // DATA DELETIONS & CRITICAL DATA UPDATES (ADMIN ONLY)
  // ----------------------------------------------------
  const handleDeleteCustomer = (customerId: string) => {
    const cust = customers.find(c => c.id === customerId);
    if (!cust) return;
    if (window.confirm(`Apakah Anda yakin ingin menghapus pelanggan "${cust.name}"? Semua data hutang piutang terkait pelanggan ini juga akan dibersihkan.`)) {
      const updatedCusts = customers.filter(c => c.id !== customerId);
      const updatedDebts = debts.filter(d => d.customerId !== customerId);
      const updatedLoans = loans.filter(l => l.customerId !== customerId);
      
      setCustomers(updatedCusts);
      localStorage.setItem('marstore_customers', JSON.stringify(updatedCusts));
      
      setDebts(updatedDebts);
      localStorage.setItem('marstore_debts', JSON.stringify(updatedDebts));

      setLoans(updatedLoans);
      localStorage.setItem('marstore_loans', JSON.stringify(updatedLoans));
    }
  };

  const handleDeleteDebt = (debtId: string) => {
    const debt = debts.find(d => d.id === debtId);
    if (!debt) return;
    if (window.confirm(`Apakah Anda yakin ingin menghapus catatan piutang sebesar ${debt.amount}?`)) {
      const updatedDebts = debts.filter(d => d.id !== debtId);
      setDebts(updatedDebts);
      localStorage.setItem('marstore_debts', JSON.stringify(updatedDebts));

      // Also adjust customer's totalDebt
      const updatedCusts = customers.map(c => {
        if (c.id === debt.customerId) {
          return {
            ...c,
            totalDebt: Math.max(0, c.totalDebt - debt.amount)
          };
        }
        return c;
      });
      setCustomers(updatedCusts);
      localStorage.setItem('marstore_customers', JSON.stringify(updatedCusts));
    }
  };

  const handleDeleteLoan = (loanId: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus catatan pinjaman ini?`)) {
      const updatedLoans = loans.filter(l => l.id !== loanId);
      setLoans(updatedLoans);
      localStorage.setItem('marstore_loans', JSON.stringify(updatedLoans));
    }
  };

  const handleDeleteTransaction = (trxId: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus catatan transaksi ini?`)) {
      const updatedTrx = transactions.filter(t => t.id !== trxId);
      setTransactions(updatedTrx);
      localStorage.setItem('marstore_transactions', JSON.stringify(updatedTrx));
    }
  };

  const handleDeleteExpense = (expId: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus catatan pengeluaran ini?`)) {
      const updatedExpenses = expenses.filter(e => e.id !== expId);
      setExpenses(updatedExpenses);
      localStorage.setItem('marstore_expenses', JSON.stringify(updatedExpenses));
    }
  };

  // Register operational expense
  const handleAddExpense = (newExpData: Omit<Expense, 'id' | 'date'>) => {
    const newExpense: Expense = {
      ...newExpData,
      id: `EXP-${Math.floor(Math.random() * 9000 + 1000)}`,
      date: new Date().toISOString().split('T')[0]
    };
    const updated = [newExpense, ...expenses];
    setExpenses(updated);
    localStorage.setItem('marstore_expenses', JSON.stringify(updated));
  };

  const handleAddNote = (title: string, content: string) => {
    const newNote: Note = {
      id: `NOTE-${Math.floor(Math.random() * 9000 + 1000)}`,
      title,
      content,
      date: new Date().toISOString().split('T')[0]
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    localStorage.setItem('marstore_notes', JSON.stringify(updated));
  };

  const handleDeleteNote = (noteId: string) => {
    const updated = notes.filter(n => n.id !== noteId);
    setNotes(updated);
    localStorage.setItem('marstore_notes', JSON.stringify(updated));
  };

  // Process checkout transactions (POS Cashier)
  const handleCheckout = (checkoutData: {
    items: { product: Product; quantity: number }[];
    customerId: string;
    paymentMethod: 'Cash' | 'QRIS' | 'Transfer' | 'Credit';
  }) => {
    
    // 1. Deduct Product stocks
    const updatedProducts = products.map((prod: Product) => {
      const cartItem = checkoutData.items.find(item => item.product.id === prod.id);
      if (cartItem) {
        const newStock = prod.stock - cartItem.quantity;
        return { ...prod, stock: newStock < 0 ? 0 : newStock };
      }
      return prod;
    });

    // 2. Calculations
    const subtotal = checkoutData.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const taxAmount = Math.round(subtotal * 0.11); // 11% tax PPN
    const total = subtotal + taxAmount;

    // 3. Customer CRM aggregates
    let updatedCustomers = [...customers];
    if (checkoutData.customerId) {
      updatedCustomers = customers.map((c: Customer) => {
        if (c.id === checkoutData.customerId) {
          const extraDebt = checkoutData.paymentMethod === 'Credit' ? total : 0;
          return {
            ...c,
            totalSpent: c.totalSpent + total,
            totalDebt: c.totalDebt + extraDebt,
            lastTransactionDate: new Date().toISOString().replace('T', ' ').substring(0, 16)
          };
        }
        return c;
      });

      // If credit, insert an outstanding Debt record
      if (checkoutData.paymentMethod === 'Credit') {
        const activeCust = customers.find(c => c.id === checkoutData.customerId);
        const newDebt: Debt = {
          id: `DEBT-${Math.floor(Math.random() * 9000 + 1000)}`,
          customerId: checkoutData.customerId,
          customerName: activeCust ? activeCust.name : 'Anggota',
          amount: total,
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days credit
          status: 'Unpaid',
          dateAdded: new Date().toISOString().split('T')[0]
        };
        setDebts(prev => {
          const next = [newDebt, ...prev];
          localStorage.setItem('marstore_debts', JSON.stringify(next));
          return next;
        });
      }
    }

    // 4. Create invoice transaction
    const newTx: Transaction = {
      id: `TRX-${Math.floor(Math.random() * 9000 + 1000)}`,
      customerId: checkoutData.customerId || undefined,
      customerName: checkoutData.customerId 
        ? (customers.find(c => c.id === checkoutData.customerId)?.name || 'Umum (Walk-In)') 
        : 'Umum (Walk-In)',
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      itemsCount: checkoutData.items.reduce((sum, item) => sum + item.quantity, 0),
      total,
      paymentMethod: checkoutData.paymentMethod,
      status: 'Completed',
      type: 'POS'
    };

    const nextTransactions = [newTx, ...transactions];
    setTransactions(nextTransactions);
    localStorage.setItem('marstore_transactions', JSON.stringify(nextTransactions));

    setProducts(updatedProducts);
    localStorage.setItem('marstore_products', JSON.stringify(updatedProducts));

    setCustomers(updatedCustomers);
    localStorage.setItem('marstore_customers', JSON.stringify(updatedCustomers));
  };

  // Process PPOB transaction
  const handlePPOBTransaction = (targetNumber: string, productId: string) => {
    const selectedProd = mockPPOBProducts.find(p => p.id === productId);
    if (!selectedProd) return;

    const totalCost = selectedProd.price + selectedProd.fee;

    // Deduct limit/balance
    const nextBalance = ppobBalance - totalCost;
    setPpobBalance(nextBalance);
    localStorage.setItem('marstore_ppob_balance', String(nextBalance));

    // Create a PPOB mutasi record
    const ppobTx: PPOBTransaction = {
      id: `PPOB-TRX-${Math.floor(Math.random() * 9000 + 1000)}`,
      category: selectedProd.category,
      targetNumber,
      productName: selectedProd.name,
      amount: totalCost,
      status: 'Success',
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    // record general transaction list so sales displays reflect this
    const generalTx: Transaction = {
      id: `TRX-${Math.floor(Math.random() * 9000 + 1000)}`,
      customerName: 'Sistem PPOB Gateway',
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      itemsCount: 1,
      total: totalCost,
      paymentMethod: 'QRIS',
      status: 'Completed',
      type: 'PPOB',
      details: `${selectedProd.name} ke ${targetNumber}`
    };

    const nextPPOBTrx = [ppobTx, ...ppobTransactions];
    setPpobTransactions(nextPPOBTrx);
    localStorage.setItem('marstore_ppob_transactions', JSON.stringify(nextPPOBTrx));

    const nextTx = [generalTx, ...transactions];
    setTransactions(nextTx);
    localStorage.setItem('marstore_transactions', JSON.stringify(nextTx));
  };

  // Adjust product stock counts and cost prices (HPP)
  const handleUpdateProductStock = (productId: string, newStock: number, newCostPrice?: number, newPrice?: number) => {
    const updated = products.map((p: Product) => {
      if (p.id === productId) {
        return { 
          ...p, 
          stock: newStock,
          costPrice: newCostPrice !== undefined ? newCostPrice : p.costPrice,
          price: newPrice !== undefined ? newPrice : p.price
        };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem('marstore_products', JSON.stringify(updated));
  };

  const handleAddProduct = (newProductData: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...newProductData,
      id: `PROD-${Math.floor(Math.random() * 900 + 100)}`
    };
    const updated = [newProduct, ...products];
    setProducts(updated);
    localStorage.setItem('marstore_products', JSON.stringify(updated));
  };

  // Quick settings save
  const handleUpdateSettings = (storeName: string, taxPercent: number) => {
    // Simply saves to local state for simulated settings persist
    localStorage.setItem('marstore_settings_name', storeName);
    localStorage.setItem('marstore_settings_tax', String(taxPercent));
  };

  // Hard wipe database
  const resetAllData = () => {
    if (window.confirm('Apakah Anda yakin ingin mengatur ulang seluruh database MarStore ke data bawaan pabrik?')) {
      localStorage.clear();
      setCustomers(mockCustomers);
      setProducts(mockProducts);
      setTransactions(mockTransactions);
      setDebts(mockDebts);
      setLoans(mockLoans);
      setPpobTransactions(mockPPOBTransactions);
      setPpobBalance(5000000);
      setExpenses(mockExpenses);
      setSuppliers(mockSuppliers);
      setUsers(mockUsers);
      setActivePage('dashboard');
    }
  };

  // ----------------------------------------------------
  // PRIMARY LAYOUT ROUTER
  // ----------------------------------------------------
  const renderActiveView = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardView
            customers={customers}
            setCustomers={setCustomers}
            products={products}
            setProducts={setProducts}
            transactions={transactions}
            setTransactions={setTransactions}
            debts={debts}
            setDebts={setDebts}
            loans={loans}
            ppobBalance={ppobBalance}
            onNavigate={setActivePage}
            resetAllData={resetAllData}
            notes={notes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
          />
        );

      case 'foto_catatan':
        return (
          <PhotoLedgerView
            customers={customers}
            setCustomers={setCustomers}
            debts={debts}
            setDebts={setDebts}
            transactions={transactions}
            setTransactions={setTransactions}
          />
        );

      case 'kasir':
        return (
          <CashierView
            products={products}
            customers={customers}
            onCheckout={handleCheckout}
          />
        );

      case 'pelanggan':
        return (
          <CustomerView
            customers={customers}
            onAddCustomer={handleAddCustomer}
            onPayDebt={handlePayDebt}
            onDeleteCustomer={handleDeleteCustomer}
          />
        );

      case 'produk':
        return (
          <ProductView
            products={products}
            onAddProduct={handleAddProduct}
            onUpdateStock={handleUpdateProductStock}
          />
        );

      // Fallbacks / auxiliary menus managed inside OtherViews component
      default:
        return (
          <OtherViews
            viewId={activePage}
            customers={customers}
            transactions={transactions}
            debts={debts}
            loans={loans}
            ppobProducts={mockPPOBProducts}
            ppobTransactions={ppobTransactions}
            expenses={expenses}
            suppliers={suppliers}
            users={users}
            ppobBalance={ppobBalance}
            products={products}
            onAddDebt={handleAddDebt}
            onAddLoan={handleAddLoan}
            onAddExpense={handleAddExpense}
            onTransactPPOB={handlePPOBTransaction}
            onUpdateSettings={handleUpdateSettings}
            onDeleteCustomer={handleDeleteCustomer}
            onDeleteDebt={handleDeleteDebt}
            onDeleteLoan={handleDeleteLoan}
            onDeleteTransaction={handleDeleteTransaction}
            onDeleteExpense={handleDeleteExpense}
            onAddTransaction={(newTx: any) => {
              const updated = [newTx, ...transactions];
              setTransactions(updated);
              localStorage.setItem('marstore_transactions', JSON.stringify(updated));
            }}
          />
        );
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-700 font-sans antialiased">
      
      {/* Drawer Navigation Bar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={saveCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Header toolbar */}
        <Navbar
          activePage={activePage}
          isMobileOpen={isMobileSidebarOpen}
          setIsMobileOpen={setIsMobileSidebarOpen}
          onQuickPOS={() => setActivePage('kasir')}
        />

        {/* Dynamic page container */}
        <main className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200">
          <div className="max-w-7xl mx-auto">
            {renderActiveView()}
          </div>
        </main>

      </div>

    </div>
  );
}
