import React, { useState } from 'react';
import { 
  FileText, 
  CreditCard, 
  Coins, 
  Zap, 
  BarChart3, 
  TrendingDown, 
  Truck, 
  UserCog, 
  Settings, 
  Plus, 
  Printer, 
  Check, 
  Smartphone, 
  Trash2,
  Users
} from 'lucide-react';
import { Customer, Transaction, Debt, Loan, PPOBProduct, PPOBTransaction, Expense, Supplier, User, Product } from '../types';
import { formatRupiah, formatDate, formatDateTime } from '../utils';

interface OtherViewsProps {
  viewId: string;
  customers: Customer[];
  transactions: Transaction[];
  debts: Debt[];
  loans: Loan[];
  ppobProducts: PPOBProduct[];
  ppobTransactions: PPOBTransaction[];
  expenses: Expense[];
  suppliers: Supplier[];
  users: User[];
  ppobBalance: number;
  products?: Product[]; // optional fallback for safety
  onAddDebt: (debt: Omit<Debt, 'id' | 'status' | 'dateAdded'>) => void;
  onAddLoan: (loan: Omit<Loan, 'id' | 'status' | 'dateAdded' | 'monthlyInstallment' | 'dueDate'>) => void;
  onAddExpense: (expense: Omit<Expense, 'id' | 'date'>) => void;
  onTransactPPOB: (phone: string, productId: string) => void;
  onUpdateSettings: (storeName: string, taxPercent: number) => void;
  onDeleteCustomer?: (customerId: string) => void;
  onDeleteDebt?: (debtId: string) => void;
  onDeleteLoan?: (loanId: string) => void;
  onDeleteTransaction?: (trxId: string) => void;
  onDeleteExpense?: (expId: string) => void;
  onAddTransaction?: (trx: any) => void;
}

export default function OtherViews({
  viewId,
  customers,
  transactions,
  debts,
  loans,
  ppobProducts,
  ppobTransactions,
  expenses,
  suppliers,
  users,
  ppobBalance,
  products = [],
  onAddDebt,
  onAddLoan,
  onAddExpense,
  onTransactPPOB,
  onUpdateSettings,
  onDeleteCustomer,
  onDeleteDebt,
  onDeleteLoan,
  onDeleteTransaction,
  onDeleteExpense,
  onAddTransaction
}: OtherViewsProps) {
  
  // PPOB view state
  const [ppobCategory, setPpobCategory] = useState<'Pulsa' | 'PLN' | 'PDAM' | 'BPJS'>('Pulsa');
  const [ppobTargetNo, setPpobTargetNo] = useState('');
  const [ppobSelectedProdId, setPpobSelectedProdId] = useState('');
  const [ppobMessage, setPpobMessage] = useState('');

  // Debt Recording form
  const [isAddDebtOpen, setIsAddDebtOpen] = useState(false);
  const [debtCustId, setDebtCustId] = useState(customers[0]?.id || '');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtDueDate, setDebtDueDate] = useState('2026-07-20');

  // Loan Recording form
  const [isAddLoanOpen, setIsAddLoanOpen] = useState(false);
  const [loanCustId, setLoanCustId] = useState(customers[0]?.id || '');
  const [loanAmount, setLoanAmount] = useState('');
  const [loanTenor, setLoanTenor] = useState('3');
  const [loanInterest, setLoanInterest] = useState('2');

  // Expense form
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expCategory, setExpCategory] = useState('Listrik & Air');
  const [expAmount, setExpAmount] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expPayer, setExpPayer] = useState('Owner');

  // Settings
  const [settingsStoreName, setSettingsStoreName] = useState('MarStore Retail Group');
  const [settingsTaxPercent, setSettingsTaxPercent] = useState('11');
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Admin Panel states
  const [adminTab, setAdminTab] = useState<'pelanggan' | 'piutang' | 'transaksi' | 'pengeluaran'>('pelanggan');
  
  // Quick direct recording forms inside Admin settings
  const [isAdminAddDebtOpen, setIsAdminAddDebtOpen] = useState(false);
  const [isAdminAddLoanOpen, setIsAdminAddLoanOpen] = useState(false);
  const [isAdminAddTrxOpen, setIsAdminAddTrxOpen] = useState(false);
  const [isAdminAddExpOpen, setIsAdminAddExpOpen] = useState(false);

  // Form states for Admin Direct recording
  const [adminDebtCustId, setAdminDebtCustId] = useState(customers[0]?.id || '');
  const [adminDebtAmount, setAdminDebtAmount] = useState('');
  const [adminDebtDueDate, setAdminDebtDueDate] = useState('2026-07-20');

  const [adminLoanCustId, setAdminLoanCustId] = useState(customers[0]?.id || '');
  const [adminLoanAmount, setAdminLoanAmount] = useState('');
  const [adminLoanTenor, setAdminLoanTenor] = useState('3');
  const [adminLoanInterest, setAdminLoanInterest] = useState('2');

  const [adminTrxCustId, setAdminTrxCustId] = useState('');
  const [adminTrxAmount, setAdminTrxAmount] = useState('');
  const [adminTrxMethod, setAdminTrxMethod] = useState<'Cash' | 'QRIS' | 'Transfer'>('Cash');
  const [adminTrxNotes, setAdminTrxNotes] = useState('');

  const [adminExpCategory, setAdminExpCategory] = useState('Listrik & Air');
  const [adminExpAmount, setAdminExpAmount] = useState('');
  const [adminExpDesc, setAdminExpDesc] = useState('');
  const [adminExpPayer, setAdminExpPayer] = useState('Owner');

  // Submit handlers for admin control
  const handleAdminDebtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find(c => c.id === adminDebtCustId);
    if (!cust || !adminDebtAmount) return;
    onAddDebt({
      customerId: adminDebtCustId,
      customerName: cust.name,
      amount: Number(adminDebtAmount),
      dueDate: adminDebtDueDate
    });
    setAdminDebtAmount('');
    setIsAdminAddDebtOpen(false);
  };

  const handleAdminLoanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find(c => c.id === adminLoanCustId);
    if (!cust || !adminLoanAmount) return;
    onAddLoan({
      customerId: adminLoanCustId,
      customerName: cust.name,
      amount: Number(adminLoanAmount),
      interestRate: Number(adminLoanInterest),
      tenorMonths: Number(adminLoanTenor)
    });
    setAdminLoanAmount('');
    setIsAdminAddLoanOpen(false);
  };

  const handleAdminTrxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminTrxAmount) return;
    const custName = customers.find(c => c.id === adminTrxCustId)?.name || 'Umum (Walk-In)';
    const newTx = {
      id: `TRX-${Math.floor(Math.random() * 9000 + 1000)}`,
      customerId: adminTrxCustId || undefined,
      customerName: custName,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      itemsCount: 0,
      total: Number(adminTrxAmount),
      paymentMethod: adminTrxMethod,
      status: 'Completed',
      type: 'POS',
      details: adminTrxNotes || 'Pencatatan transaksi manual oleh Admin'
    };
    if (onAddTransaction) {
      onAddTransaction(newTx);
    }
    setAdminTrxAmount('');
    setAdminTrxNotes('');
    setIsAdminAddTrxOpen(false);
  };

  const handleAdminExpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminExpAmount || !adminExpDesc) return;
    onAddExpense({
      category: adminExpCategory,
      amount: Number(adminExpAmount),
      description: adminExpDesc,
      payer: adminExpPayer
    });
    setAdminExpAmount('');
    setAdminExpDesc('');
    setIsAdminAddExpOpen(false);
  };

  // Active selected invoice for modal preview
  const [previewInvoiceId, setPreviewInvoiceId] = useState<string | null>(null);

  // Filter lists based on categories
  const filteredPpobProducts = ppobProducts.filter(p => p.category === ppobCategory);

  const handlePPOBCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ppobTargetNo || !ppobSelectedProdId) return;
    const selectedProd = ppobProducts.find(p => p.id === ppobSelectedProdId);
    if (!selectedProd) return;

    if (ppobBalance < selectedProd.price + selectedProd.fee) {
      setPpobMessage('❌ Gagal: Saldo PPOB Anda tidak mencukupi!');
      return;
    }

    onTransactPPOB(ppobTargetNo, ppobSelectedProdId);
    setPpobMessage(`✅ Sukses: Transaksi ${selectedProd.name} untuk nomor ${ppobTargetNo} berhasil diproses!`);
    setPpobTargetNo('');
    setPpobSelectedProdId('');
    setTimeout(() => setPpobMessage(''), 6000);
  };

  const handleDebtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find(c => c.id === debtCustId);
    if (!cust || !debtAmount) return;
    onAddDebt({
      customerId: debtCustId,
      customerName: cust.name,
      amount: Number(debtAmount),
      dueDate: debtDueDate
    });
    setDebtAmount('');
    setIsAddDebtOpen(false);
  };

  const handleLoanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find(c => c.id === loanCustId);
    if (!cust || !loanAmount) return;
    onAddLoan({
      customerId: loanCustId,
      customerName: cust.name,
      amount: Number(loanAmount),
      interestRate: Number(loanInterest),
      tenorMonths: Number(loanTenor)
    });
    setLoanAmount('');
    setIsAddLoanOpen(false);
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expAmount || !expDesc) return;
    onAddExpense({
      category: expCategory,
      amount: Number(expAmount),
      description: expDesc,
      payer: expPayer
    });
    setExpAmount('');
    setExpDesc('');
    setIsAddExpenseOpen(false);
  };

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(settingsStoreName, Number(settingsTaxPercent));
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3000);
  };

  const activeInvoice = transactions.find(t => t.id === previewInvoiceId);

  // ----------------------------------------------------
  // VIEW RENDERER SWITCH
  // ----------------------------------------------------
  switch (viewId) {

    case 'invoice':
      return (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800">Riwayat Cetak Invoice & Struk</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Daftar semua tagihan transaksi pelanggan yang valid secara fiskal</p>
          </div>

          <div className="bg-white rounded-[18px] border border-slate-100 shadow-xs overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                  <th className="py-3 pl-5">Nomor Invoice</th>
                  <th className="py-3">Nama Pelanggan</th>
                  <th className="py-3">Waktu Transaksi</th>
                  <th className="py-3">Metode Bayar</th>
                  <th className="py-3 text-right">Total Transaksi</th>
                  <th className="py-3 text-center">Status</th>
                  <th className="py-3 text-center pr-5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50/50 text-xs">
                {transactions.map((trx) => (
                  <tr key={trx.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-3.5 pl-5 font-bold font-mono text-emerald-600">{trx.id}</td>
                    <td className="py-3.5 font-semibold text-slate-800">{trx.customerName}</td>
                    <td className="py-3.5 text-slate-400 font-mono text-[10px]">{trx.date}</td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 bg-slate-50 text-slate-600 rounded-md font-bold text-[9px] border border-slate-100">
                        {trx.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3.5 text-right font-black text-slate-800 font-mono">{formatRupiah(trx.total)}</td>
                    <td className="py-3.5 text-center">
                      <span className="inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100">
                        Tertagih
                      </span>
                    </td>
                    <td className="py-3.5 text-center pr-5">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                        <button
                          onClick={() => setPreviewInvoiceId(trx.id)}
                          className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 border border-slate-200 text-[10px] font-bold rounded-lg cursor-pointer flex items-center gap-1 mx-auto"
                        >
                          <FileText size={12} />
                          Lihat Struk
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Invoice Preview modal */}
          {previewInvoiceId && activeInvoice && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-2xl max-w-sm w-full shadow-2xl relative border border-slate-100 text-slate-800 font-mono">
                <div className="text-center pb-4 border-b border-dashed border-slate-200">
                  <h4 className="font-black text-sm text-slate-800">MARSTORE RETAIL CO.</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Sistem Kasir Ritel & Keanggotaan</p>
                  <p className="text-[10px] text-slate-400">Pemberi: Ibrahim Mariez (Owner)</p>
                </div>

                <div className="py-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>INVOICE ID:</span>
                    <span className="font-bold text-emerald-600">{activeInvoice.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>PELANGGAN:</span>
                    <span>{activeInvoice.customerName.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>WAKTU:</span>
                    <span>{activeInvoice.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>METODE:</span>
                    <span>{activeInvoice.paymentMethod.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>TIPE TRX:</span>
                    <span>{activeInvoice.type}</span>
                  </div>
                  {activeInvoice.details && (
                    <div className="flex justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-500">
                      <span>INFO:</span>
                      <span className="text-right">{activeInvoice.details}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 text-sm">
                    <span className="font-black">TOTAL:</span>
                    <span className="font-black text-emerald-600">{formatRupiah(activeInvoice.total)}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Printer size={12} />
                    Print PDF
                  </button>
                  <button
                    onClick={() => setPreviewInvoiceId(null)}
                    className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );

    case 'hutang':
      return (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Catatan Piutang & Tagihan Pelanggan</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Kelola tagihan kredit tempo yang diberikan kepada pembeli terverifikasi</p>
            </div>
            <button
              onClick={() => setIsAddDebtOpen(true)}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm shadow-amber-600/10"
            >
              <Plus size={14} />
              Catat Piutang Baru
            </button>
          </div>

          <div className="bg-white rounded-[18px] border border-slate-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[500px] sm:min-w-0">
                <thead>
                  <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                    <th className="py-3 pl-5">Nama Debitur</th>
                    <th className="py-3 hidden sm:table-cell">Tanggal Mulai</th>
                    <th className="py-3">Jatuh Tempo</th>
                    <th className="py-3 text-right">Nilai Piutang</th>
                    <th className="py-3 text-center">Status</th>
                    <th className="py-3 text-center pr-5">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50/50 text-xs">
                  {debts.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 pl-5 font-semibold text-slate-800">{d.customerName}</td>
                      <td className="py-3.5 text-slate-400 font-mono text-[10px] hidden sm:table-cell">{formatDate(d.dateAdded)}</td>
                      <td className="py-3.5 font-bold text-slate-600 font-mono text-[10px]">{formatDate(d.dueDate)}</td>
                      <td className="py-3.5 text-right font-black text-slate-800 font-mono">{formatRupiah(d.amount)}</td>
                      <td className="py-3.5 text-center">
                        <span className={`inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                          d.status === 'Overdue' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                          d.status === 'Paid' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                          'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {d.status === 'Overdue' ? 'Lewat Tempo' : d.status === 'Paid' ? 'Lunas' : 'Belum Lunas'}
                        </span>
                      </td>
                      <td className="py-3.5 text-center pr-5">
                        <button
                          onClick={() => {
                            if (onDeleteDebt && window.confirm(`Apakah Anda yakin ingin menghapus catatan piutang sebesar ${formatRupiah(d.amount)} untuk ${d.customerName}?`)) {
                              onDeleteDebt(d.id);
                            }
                          }}
                          className="p-1 hover:bg-rose-50 text-rose-600 hover:text-rose-800 rounded-lg cursor-pointer transition-colors"
                          title="Hapus Piutang"
                        >
                          <Trash2 size={14} className="mx-auto" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Debt Modal */}
          {isAddDebtOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl">
                <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <CreditCard size={18} className="text-amber-600" />
                  Catat Piutang Manual
                </h3>
                <form onSubmit={handleDebtSubmit} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Debitur (Pelanggan) *</label>
                    <select
                      value={debtCustId}
                      onChange={(e) => setDebtCustId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                    >
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Jumlah Piutang (IDR) *</label>
                    <input
                      type="number"
                      required
                      placeholder="Nilai piutang..."
                      value={debtAmount}
                      onChange={(e) => setDebtAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Batas Jatuh Tempo *</label>
                    <input
                      type="date"
                      required
                      value={debtDueDate}
                      onChange={(e) => setDebtDueDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="flex gap-2.5 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsAddDebtOpen(false)}
                      className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Simpan Catatan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      );

    case 'danapinjam':
      return (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Sistem Kredit Dana Pinjam Tunai</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Pemantauan pinjaman dana kas produktif dengan tenor berulang untuk pedagang/mitra kecil</p>
            </div>
            <button
              onClick={() => setIsAddLoanOpen(true)}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm shadow-purple-600/10"
            >
              <Plus size={14} />
              Cairkan Dana Baru
            </button>
          </div>

          <div className="bg-white rounded-[18px] border border-slate-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px] sm:min-w-0">
                <thead>
                  <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                    <th className="py-3 pl-5 hidden sm:table-cell">No. Pinjaman</th>
                    <th className="py-3">Nama Penerima</th>
                    <th className="py-3">Jumlah Pokok</th>
                    <th className="py-3 text-center hidden sm:table-cell">Bunga</th>
                    <th className="py-3 text-center">Tenor</th>
                    <th className="py-3 text-right">Cicilan Bulanan</th>
                    <th className="py-3 text-center">Status</th>
                    <th className="py-3 text-center pr-5">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50/50 text-xs">
                  {loans.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 pl-5 font-bold font-mono text-slate-500 hidden sm:table-cell">{l.id}</td>
                      <td className="py-3.5 font-semibold text-slate-800">{l.customerName}</td>
                      <td className="py-3.5 font-bold text-slate-800 font-mono">{formatRupiah(l.amount)}</td>
                      <td className="py-3.5 text-center font-mono font-bold text-purple-700 hidden sm:table-cell">{l.interestRate}%</td>
                      <td className="py-3.5 text-center font-semibold text-slate-600">
                        {l.tenorMonths === 0.25 ? '1 Minggu' : `${l.tenorMonths} Bln`}
                      </td>
                      <td className="py-3.5 text-right font-black text-slate-800 font-mono">
                        {formatRupiah(l.monthlyInstallment)}
                        {l.tenorMonths === 0.25 && <span className="text-[9px] text-purple-600 block leading-none mt-0.5">(Sekali Bayar)</span>}
                      </td>
                      <td className="py-3.5 text-center">
                        <span className="inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-100">
                          {l.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-center pr-5">
                        <button
                          onClick={() => {
                            if (onDeleteLoan && window.confirm(`Apakah Anda yakin ingin menghapus catatan pinjaman sebesar ${formatRupiah(l.amount)} untuk ${l.customerName}?`)) {
                              onDeleteLoan(l.id);
                            }
                          }}
                          className="p-1 hover:bg-rose-50 text-rose-600 hover:text-rose-800 rounded-lg cursor-pointer transition-colors"
                          title="Hapus Pinjaman"
                        >
                          <Trash2 size={14} className="mx-auto" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Loan Modal */}
          {isAddLoanOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl">
                <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Coins size={18} className="text-purple-600" />
                  Buat Pencairan Dana Pinjam
                </h3>
                <form onSubmit={handleLoanSubmit} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Debitur (Pelanggan VIP) *</label>
                    <select
                      value={loanCustId}
                      onChange={(e) => setLoanCustId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                    >
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.status})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nilai Pokok Pinjaman (IDR) *</label>
                    <input
                      type="number"
                      required
                      placeholder="Nilai pokok pencairan..."
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Tenor / Durasi</label>
                      <select
                        value={loanTenor}
                        onChange={(e) => setLoanTenor(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                      >
                        <option value="0.25">1 Minggu (Tagihan Sabtu)</option>
                        <option value="3">3 Bulan</option>
                        <option value="6">6 Bulan</option>
                        <option value="12">12 Bulan</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Bunga Bulanan (%)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={loanInterest}
                        onChange={(e) => setLoanInterest(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsAddLoanOpen(false)}
                      className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Konfirmasi Cairkan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      );

    case 'ppob':
      return (
        <div className="space-y-6 animate-fadeIn">
          
          <div className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800">Layanan Topup Pulsa & PPOB</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Sistem penjualan Pulsa Seluler, Paket Data, Token Listrik PLN, Tagihan PDAM, BPJS secara otomatis</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Purchase Form (1 Col) */}
            <div className="bg-white p-6 rounded-[18px] border border-slate-100 shadow-xs flex flex-col justify-between">
              <form onSubmit={handlePPOBCheckout} className="space-y-4">
                
                {/* Category select */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Pilih Layanan</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Pulsa', 'PLN', 'PDAM', 'BPJS'] as const).map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setPpobCategory(cat);
                          setPpobSelectedProdId('');
                        }}
                        className={`
                          py-2.5 rounded-xl border font-bold text-xs transition-all cursor-pointer flex flex-col items-center justify-center gap-1
                          ${ppobCategory === cat 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-xs' 
                            : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
                          }
                        `}
                      >
                        <Zap size={14} className={ppobCategory === cat ? 'text-emerald-600' : 'text-slate-400'} />
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input target number */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                    {ppobCategory === 'Pulsa' ? 'Nomor HP Tujuan *' : 'Nomor Meter / Pelanggan *'}
                  </label>
                  <div className="relative">
                    <Smartphone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      required
                      placeholder={ppobCategory === 'Pulsa' ? 'Contoh: 081234567890' : 'Contoh: 14032948293'}
                      value={ppobTargetNo}
                      onChange={(e) => setPpobTargetNo(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-emerald-500 font-mono"
                    />
                  </div>
                </div>

                {/* Select product item */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Pilih Nominal / Paket</label>
                  <select
                    value={ppobSelectedProdId}
                    onChange={(e) => setPpobSelectedProdId(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-100 text-xs rounded-xl px-3 py-2.5"
                  >
                    <option value="">-- Silahkan Pilih Produk --</option>
                    {filteredPpobProducts.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} — Harga: {formatRupiah(p.price + p.fee)} (Biaya: {formatRupiah(p.fee)})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={!ppobTargetNo || !ppobSelectedProdId}
                  className={`
                    w-full py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer
                    ${(ppobTargetNo && ppobSelectedProdId)
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm' 
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }
                  `}
                >
                  <Check size={16} />
                  Bayar & Proses Sekarang
                </button>
              </form>

              {/* simulated notification */}
              {ppobMessage && (
                <div className={`mt-4 p-3 rounded-xl text-xs font-semibold ${ppobMessage.startsWith('❌') ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-800'}`}>
                  {ppobMessage}
                </div>
              )}
            </div>

            {/* PPOB Logs Table (2 Cols) */}
            <div className="md:col-span-2 bg-white rounded-[18px] border border-slate-100 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div className="p-5 border-b border-slate-50">
                  <h4 className="text-xs font-black text-slate-800">Riwayat Mutasi PPOB Terbaru</h4>
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                      <th className="py-2.5 pl-5">No Transaksi</th>
                      <th className="py-2.5">Tipe</th>
                      <th className="py-2.5">Nomor Tujuan</th>
                      <th className="py-2.5">Item</th>
                      <th className="py-2.5 text-right">Potong Saldo</th>
                      <th className="py-2.5 text-center pr-5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50/50 text-xs">
                    {ppobTransactions.map((pt) => (
                      <tr key={pt.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 pl-5 font-bold font-mono text-slate-400">{pt.id}</td>
                        <td className="py-3 font-semibold text-slate-700">{pt.category}</td>
                        <td className="py-3 font-mono text-slate-600">{pt.targetNumber}</td>
                        <td className="py-3 font-bold text-slate-800">{pt.productName}</td>
                        <td className="py-3 text-right font-black text-slate-800 font-mono">-{formatRupiah(pt.amount)}</td>
                        <td className="py-3 text-center pr-5">
                          <span className="inline-block text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
                            Sukses
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-slate-50/50 border-t border-slate-50 text-right">
                <span className="text-[10px] text-slate-500 font-bold">
                  Sisa Limit Deposit MarStore: <strong className="font-extrabold text-emerald-600">{formatRupiah(ppobBalance)}</strong>
                </span>
              </div>
            </div>

          </div>
        </div>
      );

    case 'laporan': {
      // 1. Calculate dynamic profit based on HPP and special cigarette margins
      const calculateDynamicFinance = () => {
        let totalRevenue = 0;
        let totalHPP = 0;
        let totalProfit = 0;

        transactions.forEach(tx => {
          if (tx.type === 'POS' && tx.status === 'Completed') {
            totalRevenue += tx.total;
            
            // Try to match transactions details to specific products
            let matched = false;
            if (tx.details) {
              products.forEach(p => {
                if (tx.details?.toLowerCase().includes(p.name.toLowerCase())) {
                  matched = true;
                  // Try to find the quantity sold, e.g. "x2" or "(x3)"
                  const qtyMatch = tx.details?.match(/x(\d+)/);
                  const qty = qtyMatch ? parseInt(qtyMatch[1]) : 1;

                  const cost = p.costPrice * qty;
                  totalHPP += cost;

                  if (p.category === 'Rokok') {
                    // Cigarettes have a strict profit of 3,000 IDR per pack
                    totalProfit += 3000 * qty;
                  } else {
                    // Others have standard profit: Price - HPP
                    totalProfit += Math.max(0, p.price - p.costPrice) * qty;
                  }
                }
              });
            }

            // Fallback for generic/unmatched transactions: default 15% margin
            if (!matched) {
              const estProfit = Math.round(tx.total * 0.15);
              totalHPP += tx.total - estProfit;
              totalProfit += estProfit;
            }
          }
        });

        return { totalRevenue, totalHPP, totalProfit };
      };

      const financialStats = calculateDynamicFinance();
      const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
      const estimationNetProfit = financialStats.totalProfit - totalExpense;

      // Expense category ratios for the progress bars
      const getExpenseCategoryShare = (categoryName: string) => {
        const catTotal = expenses.filter(e => e.category === categoryName).reduce((sum, e) => sum + e.amount, 0);
        if (totalExpense === 0) return { amount: 0, percent: 0 };
        return {
          amount: catTotal,
          percent: Math.round((catTotal / totalExpense) * 100)
        };
      };

      const salaryShare = getExpenseCategoryShare('Gaji Karyawan');
      const rentShare = getExpenseCategoryShare('Sewa Ruko');
      const utilityShare = getExpenseCategoryShare('Listrik & Air');
      const logisticsShare = getExpenseCategoryShare('Logistik / Operasional');

      // Helper to check product profit margin
      const getProductProfitUnit = (p: Product) => {
        if (p.category === 'Rokok') {
          return 3000; // Strict Rp 3.000 margin for Rokok
        }
        return Math.max(0, p.price - p.costPrice);
      };

      return (
        <div className="space-y-6 animate-fadeIn">
          {/* Header Card */}
          <div className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-black text-slate-800">Analisis Keuntungan HPP & Margin</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Penghitungan laba bersih riil berdasarkan Harga Pokok Penjualan (HPP) & rokok tetap untung Rp 3.000 / bungkus</p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
            >
              <Printer size={14} />
              Cetak PDF Laporan Keuntungan
            </button>
          </div>

          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Laba Rugi summary */}
            <div className="bg-white p-6 rounded-[18px] border border-slate-100 shadow-xs space-y-4">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rekapitulasi Keuntungan</h4>
              <div className="space-y-3.5 divide-y divide-slate-100">
                <div className="flex justify-between text-xs pt-1">
                  <span className="text-slate-500 font-medium">Omzet Penjualan (POS):</span>
                  <span className="font-bold font-mono text-slate-800">{formatRupiah(financialStats.totalRevenue)}</span>
                </div>
                <div className="flex justify-between text-xs pt-3">
                  <span className="text-slate-500 font-medium">Harga Pokok Penjualan (HPP):</span>
                  <span className="font-bold font-mono text-rose-600">-{formatRupiah(financialStats.totalHPP)}</span>
                </div>
                <div className="flex justify-between text-xs pt-3">
                  <span className="text-slate-500 font-medium">Beban Operasional (Pengeluaran):</span>
                  <span className="font-bold font-mono text-rose-600">-{formatRupiah(totalExpense)}</span>
                </div>
                <div className="flex justify-between text-sm pt-4 font-black border-t border-dashed border-slate-200">
                  <span className="text-slate-800">ESTIMASI UNTUNG BERSIH:</span>
                  <span className={`${estimationNetProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'} font-mono`}>
                    {formatRupiah(estimationNetProfit)}
                  </span>
                </div>
              </div>
            </div>

            {/* Expenses breakdown */}
            <div className="md:col-span-2 bg-white p-6 rounded-[18px] border border-slate-100 shadow-xs flex flex-col justify-between">
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">Grafik Beban Operasional Riil</h4>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                      <span>Gaji Karyawan</span>
                      <span className="font-mono text-[11px]">{formatRupiah(salaryShare.amount)} ({salaryShare.percent}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${salaryShare.percent}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                      <span>Sewa Ruko</span>
                      <span className="font-mono text-[11px]">{formatRupiah(rentShare.amount)} ({rentShare.percent}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${rentShare.percent}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                      <span>Listrik & Air</span>
                      <span className="font-mono text-[11px]">{formatRupiah(utilityShare.amount)} ({utilityShare.percent}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${utilityShare.percent}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                      <span>Logistik / Operasional Lainnya</span>
                      <span className="font-mono text-[11px]">{formatRupiah(logisticsShare.amount)} ({logisticsShare.percent}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${logisticsShare.percent}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Product Profit & HPP Matrix Analysis (Highly interactive and useful) */}
          <div className="bg-white p-5 rounded-[22px] border border-slate-100 shadow-xs space-y-4">
            <div>
              <h4 className="text-xs font-black text-slate-800">Daftar Margin & HPP per Produk</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Analisis keuntungan bersih jika seluruh sisa inventori ruko terjual habis</p>
            </div>

            <div className="overflow-hidden border border-slate-100 rounded-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                      <th className="py-3 pl-4">Nama Produk</th>
                      <th className="py-3">Kategori</th>
                      <th className="py-3 text-right hidden sm:table-cell">Harga HPP (Beli)</th>
                      <th className="py-3 text-right hidden sm:table-cell">Harga Jual</th>
                      <th className="py-3 text-right">Profit / Unit</th>
                      <th className="py-3 text-center hidden sm:table-cell">Sisa Stok</th>
                      <th className="py-3 text-right pr-4">Total Margin Stok</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                    {products.map((p) => {
                      const unitProfit = getProductProfitUnit(p);
                      const totalStockMargin = unitProfit * p.stock;
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 pl-4 font-bold text-slate-800">{p.name}</td>
                          <td className="py-3">
                            <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold ${
                              p.category === 'Rokok' 
                                ? 'bg-rose-50 text-rose-700 border border-rose-100/35' 
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-100/35'
                            }`}>
                              {p.category}
                            </span>
                          </td>
                          <td className="py-3 text-right font-mono text-slate-400 hidden sm:table-cell">
                            {formatRupiah(p.costPrice)}
                          </td>
                          <td className="py-3 text-right font-mono text-slate-500 hidden sm:table-cell">
                            {formatRupiah(p.price)}
                          </td>
                          <td className="py-3 text-right font-bold font-mono text-slate-800">
                            {formatRupiah(unitProfit)}
                            {p.category === 'Rokok' && (
                              <span className="text-[9px] text-rose-500 block font-bold tracking-tight">(Rokok Tetap +3.000)</span>
                            )}
                          </td>
                          <td className="py-3 text-center font-mono font-bold text-slate-600 hidden sm:table-cell">
                            {p.stock} {p.unit}
                          </td>
                          <td className="py-3 text-right font-black font-mono text-emerald-600 pr-4">
                            {formatRupiah(totalStockMargin)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      );
    }

    case 'pengeluaran':
      return (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Beban Pengeluaran Toko</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Catatan pengeluaran operasional toko non-barang dagangan</p>
            </div>
            <button
              onClick={() => setIsAddExpenseOpen(true)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm shadow-rose-600/10"
            >
              <Plus size={14} />
              Catat Pengeluaran
            </button>
          </div>

          <div className="bg-white rounded-[18px] border border-slate-100 shadow-xs overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                  <th className="py-3 pl-5">Nomor</th>
                  <th className="py-3">Kategori</th>
                  <th className="py-3">Deskripsi Pengeluaran</th>
                  <th className="py-3">Tanggal Catat</th>
                  <th className="py-3">Penanggung Jawab</th>
                  <th className="py-3 text-right pr-5">Jumlah Bayar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50/50 text-xs">
                {expenses.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 pl-5 font-bold font-mono text-slate-400">{e.id}</td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 bg-rose-50 text-rose-800 rounded-md font-bold text-[9px] border border-rose-100/30">
                        {e.category}
                      </span>
                    </td>
                    <td className="py-3.5 font-semibold text-slate-800">{e.description}</td>
                    <td className="py-3.5 font-mono text-slate-400 text-[10px]">{e.date}</td>
                    <td className="py-3.5 text-slate-600 font-medium">{e.payer}</td>
                    <td className="py-3.5 text-right font-black text-rose-600 font-mono pr-5">-{formatRupiah(e.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Expense modal */}
          {isAddExpenseOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl">
                <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <TrendingDown size={18} className="text-rose-600" />
                  Catat Pengeluaran Operasional
                </h3>
                <form onSubmit={handleExpenseSubmit} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Kategori Beban</label>
                    <select
                      value={expCategory}
                      onChange={(e) => setExpCategory(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="Listrik & Air">Listrik & Air</option>
                      <option value="Gaji Karyawan">Gaji Karyawan</option>
                      <option value="Sewa Ruko">Sewa Ruko</option>
                      <option value="Logistik & Transport">Logistik & Transport</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Jumlah Pengeluaran (IDR) *</label>
                    <input
                      type="number"
                      required
                      placeholder="Contoh: 150000"
                      value={expAmount}
                      onChange={(e) => setExpAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Keterangan / Deskripsi *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Beli Token Listrik Cadangan"
                      value={expDesc}
                      onChange={(e) => setExpDesc(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Petugas Pembayar</label>
                    <select
                      value={expPayer}
                      onChange={(e) => setExpPayer(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="Owner">Owner (Ibrahim M)</option>
                      <option value="Admin">Admin (Sarah A)</option>
                      <option value="Cashier">Kasir (Rian K)</option>
                    </select>
                  </div>

                  <div className="flex gap-2.5 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsAddExpenseOpen(false)}
                      className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Simpan Catatan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      );

    case 'supplier':
      return (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800">Daftar Supplier / Distributor</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Daftar pabrik dan distributor utama penyuplai barang sembako toko</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {suppliers.map((supp) => (
              <div key={supp.id} className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs hover:border-emerald-500/20 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-50">
                    <span className="text-[9px] bg-slate-100 text-slate-600 font-extrabold px-2.5 py-0.5 rounded-full font-mono">{supp.id}</span>
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-sm">Mitra Aktif</span>
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm leading-tight">{supp.name}</h4>
                  <p className="text-xs text-slate-500 mt-1">Narahubung: <strong className="font-semibold">{supp.contact}</strong></p>
                  <p className="text-xs text-slate-500">Tlp: <strong className="font-mono text-[11px]">{supp.phone}</strong></p>
                  <p className="text-xs text-slate-400 mt-2 italic truncate" title={supp.address}>Alamat: {supp.address}</p>
                </div>
                <div className="border-t border-slate-50 pt-3 mt-4 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Hutang Konsinyasi:</span>
                  <span className={`text-xs font-black font-mono ${supp.outstandingBalance > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                    {supp.outstandingBalance > 0 ? formatRupiah(supp.outstandingBalance) : 'Lunas'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'pengguna':
      return (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800">Daftar Petugas & Keamanan Pengguna</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Kelola hak akses kasir, administrator inventori, dan log audit operasional pemilik ruko</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {users.map((u) => (
              <div key={u.id} className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs hover:border-emerald-500/20 transition-all flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                  {u.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] bg-slate-100 text-slate-600 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">{u.role}</span>
                  <h4 className="font-bold text-slate-800 text-sm mt-1.5 leading-tight">{u.name}</h4>
                  <p className="text-xs text-slate-400 font-mono mt-0.5 truncate">{u.email}</p>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-600 mt-2">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    Sistem Aktif
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'pengaturan':
      return (
        <div className="space-y-6 animate-fadeIn pb-12">
          {/* Header */}
          <div className="bg-white p-5 rounded-[18px] border border-slate-100 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Konfigurasi Sistem & Pusat Kendali</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Atur identitas ruko, tarif PPN fiskal, dan operasikan kontrol admin untuk penghapusan data</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-rose-50 text-rose-700 font-bold text-[10px] rounded-full border border-rose-100 uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                Mode Super Admin
              </span>
            </div>
          </div>

          {/* Grid: Settings Form & Quick Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Settings Form (Left) */}
            <div className="bg-white p-6 rounded-[22px] border border-slate-100 shadow-xs lg:col-span-2 space-y-4">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-2 pb-2 border-b border-slate-50">
                <Settings size={14} className="text-emerald-600" />
                Identitas & Pajak Ruko
              </h4>
              <form onSubmit={saveSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Nama Toko / Ruko *</label>
                    <input
                      type="text"
                      required
                      value={settingsStoreName}
                      onChange={(e) => setSettingsStoreName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Tarif PPN Pajak (%) *</label>
                    <input
                      type="number"
                      required
                      value={settingsTaxPercent}
                      onChange={(e) => setSettingsTaxPercent(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-emerald-500 font-mono font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95 transition-all"
                  >
                    <Check size={14} />
                    Simpan Konfigurasi
                  </button>
                  {settingsSaved && (
                    <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 animate-bounce">
                      <span>✅</span> Pengaturan disimpan!
                    </span>
                  )}
                </div>
              </form>
            </div>

            {/* Quick Metrics Info Card (Right) */}
            <div className="bg-slate-900 text-white p-6 rounded-[22px] shadow-lg flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-600/10 rounded-full blur-2xl pointer-events-none" />
              <div>
                <span className="text-[9px] font-black uppercase bg-rose-600/30 text-rose-300 px-2.5 py-0.5 rounded-full tracking-widest">
                  Proteksi Data
                </span>
                <h4 className="text-sm font-black mt-3 text-slate-100">Pusat Hapus & Perbaikan</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Gunakan menu di bawah untuk menghapus catatan piutang macet, mencatat transaksi langsung, atau mengoreksi daftar nama pelanggan.
                </p>
              </div>
              <div className="text-[10px] font-mono text-slate-500 mt-4 pt-4 border-t border-slate-800 flex justify-between items-center">
                <span>Versi Engine: v4.2-Pro</span>
                <span className="text-emerald-400">● Database Online</span>
              </div>
            </div>
          </div>

          {/* PUSAT KONTROL ADMIN (ADMIN PORTAL) */}
          <div className="bg-white rounded-[22px] border border-slate-100 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100/50 bg-slate-50/50">
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Settings size={16} className="text-rose-600" />
                Pusat Kontrol Admin & Pengoreksian Catatan
              </h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5 tracking-wider">
                Hapus konsumen, piutang, transaksi, atau catat pembukuan baru secara instan
              </p>
            </div>

            {/* Tabs selector */}
            <div className="flex border-b border-slate-50 overflow-x-auto scrollbar-none text-xs font-bold bg-slate-50/20">
              {[
                { id: 'pelanggan', label: 'Pelanggan', count: customers.length },
                { id: 'piutang', label: 'Buku Piutang & Pinjaman', count: debts.length + loans.length },
                { id: 'transaksi', label: 'Transaksi Kasir', count: transactions.length },
                { id: 'pengeluaran', label: 'Pengeluaran Ruko', count: expenses.length }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id as any)}
                  className={`px-5 py-3 shrink-0 cursor-pointer border-b-2 transition-all flex items-center gap-1.5 ${
                    adminTab === tab.id
                      ? 'border-rose-600 text-rose-600 bg-rose-50/10'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {tab.label} 
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                    adminTab === tab.id ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="p-5">
              {/* Tab Content: Pelanggan */}
              {adminTab === 'pelanggan' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Daftar Pelanggan Terdaftar</span>
                  </div>
                  
                  {/* Mobile Compact List (stacked for mobile density) */}
                  <div className="block sm:hidden space-y-2">
                    {customers.length === 0 ? (
                      <p className="text-slate-400 text-xs text-center py-6 bg-slate-50 rounded-xl">Belum ada pelanggan.</p>
                    ) : (
                      customers.map(c => (
                        <div key={c.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                          <div className="min-w-0">
                            <h4 className="font-bold text-slate-800 text-xs truncate">{c.name}</h4>
                            <span className="text-[9px] text-slate-400 font-mono block mt-0.5">{c.id} • {c.phone}</span>
                            <span className="text-[10px] text-amber-600 font-bold block mt-1">Hutang: {formatRupiah(c.totalDebt)}</span>
                          </div>
                          {onDeleteCustomer && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Yakin ingin menghapus pelanggan "${c.name}"? Ini akan menghapus riwayat hutang dan transaksi pelanggan ini.`)) {
                                  onDeleteCustomer(c.id);
                                }
                              }}
                              className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl cursor-pointer transition-colors shrink-0 ml-2 active:scale-95"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                          <th className="py-2.5 pl-4">Nama Pelanggan</th>
                          <th className="py-2.5">ID Konsumen</th>
                          <th className="py-2.5">Kontak WA</th>
                          <th className="py-2.5 text-right">Batas Limit</th>
                          <th className="py-2.5 text-right">Total Belanja</th>
                          <th className="py-2.5 text-right">Total Hutang</th>
                          <th className="py-2.5 text-center pr-4">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50/50">
                        {customers.map(c => (
                          <tr key={c.id} className="hover:bg-slate-50/20 transition-colors">
                            <td className="py-3 pl-4 font-bold text-slate-800">{c.name}</td>
                            <td className="py-3 font-mono text-slate-400">{c.id}</td>
                            <td className="py-3 font-semibold text-slate-600">{c.phone}</td>
                            <td className="py-3 text-right font-mono">{formatRupiah(c.creditLimit)}</td>
                            <td className="py-3 text-right font-mono text-slate-800 font-bold">{formatRupiah(c.totalSpent)}</td>
                            <td className="py-3 text-right font-mono text-amber-600 font-bold">{formatRupiah(c.totalDebt)}</td>
                            <td className="py-3 text-center pr-4">
                              {onDeleteCustomer && (
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Yakin ingin menghapus pelanggan "${c.name}"?`)) {
                                      onDeleteCustomer(c.id);
                                    }
                                  }}
                                  className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors active:scale-90"
                                  title="Hapus Pelanggan"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab Content: Piutang & Pinjaman */}
              {adminTab === 'piutang' && (
                <div className="space-y-6">
                  {/* Sub-section: Buku Piutang (Debts) */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Daftar Buku Piutang (Kredit Toko)</span>
                      <button
                        onClick={() => setIsAdminAddDebtOpen(true)}
                        className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-[10px] font-bold cursor-pointer flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <Plus size={12} /> Catat Piutang
                      </button>
                    </div>

                    {/* Mobile list */}
                    <div className="block sm:hidden space-y-2">
                      {debts.length === 0 ? (
                        <p className="text-slate-400 text-xs text-center py-6 bg-slate-50 rounded-xl">Belum ada catatan piutang.</p>
                      ) : (
                        debts.map(d => (
                          <div key={d.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                            <div className="min-w-0">
                              <h4 className="font-bold text-slate-800 text-xs truncate">{d.customerName}</h4>
                              <span className="text-[9px] text-slate-400 block mt-0.5">Mulai: {formatDate(d.dateAdded)} • Jatuh Tempo: {formatDate(d.dueDate)}</span>
                              <span className="text-[10px] text-amber-600 font-bold block mt-1">Nilai: {formatRupiah(d.amount)} • <span className="font-mono text-[9px]">{d.status}</span></span>
                            </div>
                            {onDeleteDebt && (
                              <button
                                onClick={() => {
                                  if (window.confirm(`Yakin ingin menghapus / mengoreksi piutang ${d.customerName} senilai ${formatRupiah(d.amount)}?`)) {
                                    onDeleteDebt(d.id);
                                  }
                                }}
                                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl cursor-pointer transition-colors shrink-0 ml-2 active:scale-95"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                            <th className="py-2.5 pl-4">Debitur</th>
                            <th className="py-2.5">Tanggal Mulai</th>
                            <th className="py-2.5">Batas Tempo</th>
                            <th className="py-2.5 text-right">Nilai Piutang</th>
                            <th className="py-2.5 text-center">Status</th>
                            <th className="py-2.5 text-center pr-4">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50/50">
                          {debts.map(d => (
                            <tr key={d.id} className="hover:bg-slate-50/20 transition-colors">
                              <td className="py-2.5 pl-4 font-bold text-slate-800">{d.customerName}</td>
                              <td className="py-2.5 font-mono text-slate-400 text-[10px]">{formatDate(d.dateAdded)}</td>
                              <td className="py-2.5 font-bold text-slate-600 text-[10px]">{formatDate(d.dueDate)}</td>
                              <td className="py-2.5 text-right font-mono font-bold text-slate-800">{formatRupiah(d.amount)}</td>
                              <td className="py-2.5 text-center font-bold font-mono text-[9px]">
                                <span className={`px-2 py-0.5 rounded-full ${d.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{d.status}</span>
                              </td>
                              <td className="py-2.5 text-center pr-4">
                                {onDeleteDebt && (
                                  <button
                                    onClick={() => {
                                      if (window.confirm(`Yakin ingin menghapus piutang ini?`)) {
                                        onDeleteDebt(d.id);
                                      }
                                    }}
                                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors active:scale-90"
                                    title="Hapus Piutang"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Sub-section: Buku Pinjaman (Loans) */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Daftar Buku Pinjaman (Kredit Modal/Cash)</span>
                      <button
                        onClick={() => setIsAdminAddLoanOpen(true)}
                        className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-[10px] font-bold cursor-pointer flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <Plus size={12} /> Cairkan Dana
                      </button>
                    </div>

                    {/* Mobile list */}
                    <div className="block sm:hidden space-y-2">
                      {loans.length === 0 ? (
                        <p className="text-slate-400 text-xs text-center py-6 bg-slate-50 rounded-xl">Belum ada catatan pinjaman.</p>
                      ) : (
                        loans.map(l => (
                          <div key={l.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                            <div className="min-w-0">
                              <h4 className="font-bold text-slate-800 text-xs truncate">{l.customerName}</h4>
                              <span className="text-[9px] text-slate-400 block mt-0.5">Pokok: {formatRupiah(l.amount)} • Bunga: {l.interestRate}%</span>
                              <span className="text-[10px] text-purple-700 font-bold block mt-1">Tenor: {l.tenorMonths === 0.25 ? '1 Minggu' : `${l.tenorMonths} Bln`} • Cicilan/Tagihan: {formatRupiah(l.monthlyInstallment)}</span>
                            </div>
                            {onDeleteLoan && (
                              <button
                                onClick={() => {
                                  if (window.confirm(`Yakin ingin menghapus / mengoreksi pinjaman ${l.customerName}?`)) {
                                    onDeleteLoan(l.id);
                                  }
                                }}
                                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl cursor-pointer transition-colors shrink-0 ml-2 active:scale-95"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                            <th className="py-2.5 pl-4">Debitur VIP</th>
                            <th className="py-2.5 text-right">Pokok Pinjaman</th>
                            <th className="py-2.5 text-center">Bunga</th>
                            <th className="py-2.5 text-center">Tenor</th>
                            <th className="py-2.5 text-right">Cicilan / Tagihan</th>
                            <th className="py-2.5 text-center">Status</th>
                            <th className="py-2.5 text-center pr-4">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50/50">
                          {loans.map(l => (
                            <tr key={l.id} className="hover:bg-slate-50/20 transition-colors">
                              <td className="py-3 pl-4 font-bold text-slate-800">{l.customerName}</td>
                              <td className="py-3 text-right font-mono font-bold text-slate-600">{formatRupiah(l.amount)}</td>
                              <td className="py-3 text-center font-mono text-purple-600 font-bold">{l.interestRate}%</td>
                              <td className="py-3 text-center font-bold text-slate-600">
                                {l.tenorMonths === 0.25 ? '1 Minggu' : `${l.tenorMonths} Bln`}
                              </td>
                              <td className="py-3 text-right font-mono font-black text-slate-800">{formatRupiah(l.monthlyInstallment)}</td>
                              <td className="py-3 text-center font-bold font-mono text-[9px]">
                                <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700">{l.status}</span>
                              </td>
                              <td className="py-3 text-center pr-4">
                                {onDeleteLoan && (
                                  <button
                                    onClick={() => {
                                      if (window.confirm(`Yakin ingin menghapus catatan pinjaman ini?`)) {
                                        onDeleteLoan(l.id);
                                      }
                                    }}
                                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors active:scale-90"
                                    title="Hapus Pinjaman"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Content: Transaksi Kasir */}
              {adminTab === 'transaksi' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Daftar Riwayat Transaksi Ruko</span>
                    <button
                      onClick={() => setIsAdminAddTrxOpen(true)}
                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[10px] font-bold cursor-pointer flex items-center gap-1 active:scale-95 transition-all"
                    >
                      <Plus size={12} /> Catat Transaksi Manual
                    </button>
                  </div>

                  {/* Mobile list */}
                  <div className="block sm:hidden space-y-2">
                    {transactions.length === 0 ? (
                      <p className="text-slate-400 text-xs text-center py-6 bg-slate-50 rounded-xl">Belum ada transaksi.</p>
                    ) : (
                      transactions.map(t => (
                        <div key={t.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                          <div className="min-w-0">
                            <h4 className="font-bold text-slate-800 text-xs truncate">{t.customerName}</h4>
                            <span className="text-[9px] text-slate-400 font-mono block mt-0.5">{t.id} • {t.date}</span>
                            <span className="text-[10px] text-emerald-600 font-bold block mt-1">Total: {formatRupiah(t.total)} • <span className="text-[9px] text-slate-500">{t.paymentMethod}</span></span>
                          </div>
                          {onDeleteTransaction && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Yakin ingin menghapus transaksi ${t.id}? Tindakan ini akan membatalkan riwayat belanja.`)) {
                                  onDeleteTransaction(t.id);
                                }
                              }}
                              className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl cursor-pointer transition-colors shrink-0 ml-2 active:scale-95"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                          <th className="py-2.5 pl-4">ID Transaksi</th>
                          <th className="py-2.5">Konsumen</th>
                          <th className="py-2.5">Tanggal / Waktu</th>
                          <th className="py-2.5">Metode Bayar</th>
                          <th className="py-2.5 text-right">Total Penjualan</th>
                          <th className="py-2.5 text-center pr-4">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50/50">
                        {transactions.map(t => (
                          <tr key={t.id} className="hover:bg-slate-50/20 transition-colors group">
                            <td className="py-3 pl-4 font-bold font-mono text-slate-500">{t.id}</td>
                            <td className="py-3 font-semibold text-slate-800">{t.customerName}</td>
                            <td className="py-3 text-slate-400 font-mono text-[10px]">{t.date}</td>
                            <td className="py-3 font-bold text-slate-500 text-[10px]">{t.paymentMethod}</td>
                            <td className="py-3 text-right font-mono font-black text-emerald-600">{formatRupiah(t.total)}</td>
                            <td className="py-3 text-center pr-4">
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex justify-center">
                                {onDeleteTransaction && (
                                  <button
                                    onClick={() => {
                                      if (window.confirm(`Yakin ingin menghapus transaksi ini?`)) {
                                        onDeleteTransaction(t.id);
                                      }
                                    }}
                                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors active:scale-90"
                                    title="Hapus Transaksi"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab Content: Pengeluaran Ruko */}
              {adminTab === 'pengeluaran' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Daftar Pengeluaran Operasional</span>
                    <button
                      onClick={() => setIsAdminAddExpOpen(true)}
                      className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[10px] font-bold cursor-pointer flex items-center gap-1 active:scale-95 transition-all"
                    >
                      <Plus size={12} /> Tambah Pengeluaran
                    </button>
                  </div>

                  {/* Mobile list */}
                  <div className="block sm:hidden space-y-2">
                    {expenses.length === 0 ? (
                      <p className="text-slate-400 text-xs text-center py-6 bg-slate-50 rounded-xl">Belum ada pengeluaran.</p>
                    ) : (
                      expenses.map(e => (
                        <div key={e.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                          <div className="min-w-0">
                            <h4 className="font-bold text-slate-800 text-xs truncate">{e.description}</h4>
                            <span className="text-[9px] text-slate-400 block mt-0.5">Kategori: {e.category} • Tanggal: {e.date}</span>
                            <span className="text-[10px] text-rose-600 font-bold block mt-1">Nilai: {formatRupiah(e.amount)} • Payer: {e.payer}</span>
                          </div>
                          {onDeleteExpense && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Yakin ingin menghapus catatan pengeluaran "${e.description}"?`)) {
                                  onDeleteExpense(e.id);
                                }
                              }}
                              className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl cursor-pointer transition-colors shrink-0 ml-2 active:scale-95"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                          <th className="py-2.5 pl-4">Kategori</th>
                          <th className="py-2.5">Deskripsi Operasional</th>
                          <th className="py-2.5">Tanggal</th>
                          <th className="py-2.5">Pembayar</th>
                          <th className="py-2.5 text-right">Nilai Pengeluaran</th>
                          <th className="py-2.5 text-center pr-4">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50/50">
                        {expenses.map(e => (
                          <tr key={e.id} className="hover:bg-slate-50/20 transition-colors">
                            <td className="py-3 pl-4 font-bold text-slate-800">{e.category}</td>
                            <td className="py-3 text-slate-600 font-semibold">{e.description}</td>
                            <td className="py-3 text-slate-400 font-mono text-[10px]">{e.date}</td>
                            <td className="py-3 text-slate-500 font-bold text-[10px]">{e.payer}</td>
                            <td className="py-3 text-right font-mono font-black text-rose-600">{formatRupiah(e.amount)}</td>
                            <td className="py-3 text-center pr-4">
                              {onDeleteExpense && (
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Yakin ingin menghapus catatan pengeluaran ini?`)) {
                                      onDeleteExpense(e.id);
                                    }
                                  }}
                                  className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors active:scale-90"
                                  title="Hapus Pengeluaran"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ======================================================== */}
          {/* ADMIN POPUP MODALS                                      */}
          {/* ======================================================== */}

          {/* Modal Admin Catat Piutang */}
          {isAdminAddDebtOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-[22px] max-w-sm w-full shadow-2xl border border-slate-100 animate-scaleUp">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="p-1.5 bg-amber-50 text-amber-600 rounded-lg"><Check size={14} /></span>
                    Catat Piutang Toko
                  </h3>
                  <button onClick={() => setIsAdminAddDebtOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm">✕</button>
                </div>
                <form onSubmit={handleAdminDebtSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Pilih Debitur *</label>
                    <select
                      value={adminDebtCustId}
                      onChange={(e) => setAdminDebtCustId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nilai Piutang (IDR) *</label>
                    <input
                      type="number"
                      required
                      placeholder="Masukkan jumlah..."
                      value={adminDebtAmount}
                      onChange={(e) => setAdminDebtAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Batas Jatuh Tempo *</label>
                    <input
                      type="date"
                      required
                      value={adminDebtDueDate}
                      onChange={(e) => setAdminDebtDueDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAdminAddDebtOpen(false)}
                      className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold rounded-xl border border-slate-150 text-center"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-xs text-center"
                    >
                      Simpan Catatan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Modal Admin Cairkan Pinjaman */}
          {isAdminAddLoanOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-[22px] max-w-sm w-full shadow-2xl border border-slate-100 animate-scaleUp">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="p-1.5 bg-purple-50 text-purple-600 rounded-lg"><Coins size={14} /></span>
                    Pencairan Dana Baru
                  </h3>
                  <button onClick={() => setIsAdminAddLoanOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm">✕</button>
                </div>
                <form onSubmit={handleAdminLoanSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Debitur VIP *</label>
                    <select
                      value={adminLoanCustId}
                      onChange={(e) => setAdminLoanCustId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.status})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Pokok Pinjaman (IDR) *</label>
                    <input
                      type="number"
                      required
                      placeholder="Masukkan nilai pokok..."
                      value={adminLoanAmount}
                      onChange={(e) => setAdminLoanAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Tenor / Durasi</label>
                      <select
                        value={adminLoanTenor}
                        onChange={(e) => setAdminLoanTenor(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                      >
                        <option value="0.25">1 Minggu (Sabtu)</option>
                        <option value="3">3 Bulan</option>
                        <option value="6">6 Bulan</option>
                        <option value="12">12 Bulan</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Bunga Bulanan (%)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={adminLoanInterest}
                        onChange={(e) => setAdminLoanInterest(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                      />
                    </div>
                  </div>
                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAdminAddLoanOpen(false)}
                      className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold rounded-xl border border-slate-150 text-center"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-xs text-center"
                    >
                      Cairkan Dana
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Modal Admin Catat Transaksi Manual */}
          {isAdminAddTrxOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-[22px] max-w-sm w-full shadow-2xl border border-slate-100 animate-scaleUp">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg"><FileText size={14} /></span>
                    Transaksi Kasir Manual
                  </h3>
                  <button onClick={() => setIsAdminAddTrxOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm">✕</button>
                </div>
                <form onSubmit={handleAdminTrxSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Pilih Konsumen (Opsional)</label>
                    <select
                      value={adminTrxCustId}
                      onChange={(e) => setAdminTrxCustId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      <option value="">Umum (Walk-In)</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Jumlah Transaksi (IDR) *</label>
                    <input
                      type="number"
                      required
                      placeholder="Masukkan total belanja..."
                      value={adminTrxAmount}
                      onChange={(e) => setAdminTrxAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Metode Pembayaran</label>
                    <select
                      value={adminTrxMethod}
                      onChange={(e) => setAdminTrxMethod(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      <option value="Cash">Cash / Tunai</option>
                      <option value="QRIS">QRIS Statis/Dinamis</option>
                      <option value="Transfer">Transfer Bank</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Catatan Tambahan</label>
                    <textarea
                      placeholder="Keterangan transaksi manual..."
                      value={adminTrxNotes}
                      onChange={(e) => setAdminTrxNotes(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold h-16 resize-none"
                    />
                  </div>
                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAdminAddTrxOpen(false)}
                      className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold rounded-xl border border-slate-150 text-center"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs text-center"
                    >
                      Simpan Transaksi
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Modal Admin Tambah Pengeluaran */}
          {isAdminAddExpOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-[22px] max-w-sm w-full shadow-2xl border border-slate-100 animate-scaleUp">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg"><TrendingDown size={14} /></span>
                    Catat Pengeluaran Baru
                  </h3>
                  <button onClick={() => setIsAdminAddExpOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm">✕</button>
                </div>
                <form onSubmit={handleAdminExpSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Kategori Pengeluaran</label>
                    <select
                      value={adminExpCategory}
                      onChange={(e) => setAdminExpCategory(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      <option value="Listrik & Air">Listrik & Air</option>
                      <option value="Gaji Karyawan">Gaji Karyawan</option>
                      <option value="Sewa Tempat">Sewa Tempat</option>
                      <option value="Logistik Toko">Logistik Toko</option>
                      <option value="Lain-lain">Lain-lain</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nilai Pengeluaran (IDR) *</label>
                    <input
                      type="number"
                      required
                      placeholder="Masukkan pengeluaran..."
                      value={adminExpAmount}
                      onChange={(e) => setAdminExpAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Deskripsi Deskriptif *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bayar air PDAM bulan Juni"
                      value={adminExpDesc}
                      onChange={(e) => setAdminExpDesc(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Pembayar / Payer</label>
                    <input
                      type="text"
                      value={adminExpPayer}
                      onChange={(e) => setAdminExpPayer(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAdminAddExpOpen(false)}
                      className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold rounded-xl border border-slate-150 text-center"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs text-center"
                    >
                      Simpan Catatan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      );

    default:
      return (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs text-center">
          <p className="text-slate-500 text-xs font-semibold">Halaman tidak ditemukan.</p>
        </div>
      );
  }
}
