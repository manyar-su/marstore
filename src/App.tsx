import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardView from './components/DashboardView';
import CustomerView from './components/CustomerView';
import CashierView from './components/CashierView';
import ProductView from './components/ProductView';
import OtherViews from './components/OtherViews';
import PhotoLedgerView from './components/PhotoLedgerView';
import WhatsAppCenterView from './components/WhatsAppCenterView';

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
  User 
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
    const totalPrincipalWithInterest = newLoanData.amount + (newLoanData.amount * (newLoanData.interestRate / 100) * newLoanData.tenorMonths);
    const monthlyInstallment = Math.round(totalPrincipalWithInterest / newLoanData.tenorMonths);
    
    const newLoan: Loan = {
      ...newLoanData,
      id: `LOAN-${Math.floor(Math.random() * 9000 + 1000)}`,
      monthlyInstallment,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days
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

  // Interactive transaction simulator
  const handleSimulateSale = () => {
    if (products.length === 0) return;

    // Pick 1-2 random products
    const availableProds = products.filter(p => p.stock > 0);
    if (availableProds.length === 0) return;

    const randomCount = Math.floor(Math.random() * 2) + 1;
    const checkoutItems = [];

    for (let i = 0; i < randomCount; i++) {
      const randProd = availableProds[Math.floor(Math.random() * availableProds.length)];
      const qty = Math.floor(Math.random() * 2) + 1;
      checkoutItems.push({
        product: randProd,
        quantity: Math.min(qty, randProd.stock)
      });
    }

    // Pick random customer or walk-in
    const randCustIdx = Math.floor(Math.random() * (customers.length + 1));
    const customerId = randCustIdx < customers.length ? customers[randCustIdx].id : '';

    const methods: ('Cash' | 'QRIS' | 'Transfer')[] = ['Cash', 'QRIS', 'Transfer'];
    const paymentMethod = methods[Math.floor(Math.random() * methods.length)];

    handleCheckout({
      items: checkoutItems,
      customerId,
      paymentMethod
    });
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
            onSimulateSale={handleSimulateSale}
            resetAllData={resetAllData}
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

      case 'wpa':
        return (
          <WhatsAppCenterView
            customers={customers}
            debts={debts}
            transactions={transactions}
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
