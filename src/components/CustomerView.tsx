import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  DollarSign, 
  CreditCard, 
  Calendar,
  Sparkles,
  Phone,
  Mail,
  UserCheck,
  Trash2,
  Camera
} from 'lucide-react';
import { Customer } from '../types';
import { formatRupiah, formatNumber } from '../utils';

interface CustomerViewProps {
  customers: Customer[];
  onAddCustomer: (customer: Omit<Customer, 'id' | 'totalSpent' | 'totalDebt' | 'joinedDate' | 'lastTransactionDate'>) => void;
  onPayDebt: (customerId: string, amount: number) => void;
  onDeleteCustomer?: (customerId: string) => void;
}

export default function CustomerView({
  customers,
  onAddCustomer,
  onPayDebt,
  onDeleteCustomer
}: CustomerViewProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  // New customer form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [creditLimit, setCreditLimit] = useState('1000000');
  const [avatar, setAvatar] = useState('');
  const [avatarColor, setAvatarColor] = useState('bg-indigo-600 text-white');

  // Debt payment state
  const [payDebtCustomerId, setPayDebtCustomerId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    onAddCustomer({
      name,
      phone,
      email: email || `${name.toLowerCase().replace(/\s+/g, '')}@email.com`,
      status: 'Regular', // fallback to Regular status in type representation
      creditLimit: Number(creditLimit),
      avatar: avatar || name.substring(0, 2).toUpperCase(),
      avatarColor
    });
    
    // Reset
    setName('');
    setPhone('');
    setEmail('');
    setCreditLimit('1000000');
    setAvatar('');
    setIsAddOpen(false);
  };

  const handleSettleDebt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payDebtCustomerId || !payAmount) return;
    onPayDebt(payDebtCustomerId, Number(payAmount));
    setPayAmount('');
    setPayDebtCustomerId(null);
  };

  // Filter customers based on search term
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalCustomersCount = customers.length;
  const totalCustomersWithDebt = customers.filter(c => c.totalDebt > 0).length;
  const overallDebt = customers.reduce((sum, c) => sum + c.totalDebt, 0);

  const activePayDebtCustomer = customers.find(c => c.id === payDebtCustomerId);

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Search & Actions Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, ID, atau telepon pelanggan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold shadow-xs"
          />
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-black rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all"
        >
          <Plus size={15} />
          Registrasi Pelanggan Baru
        </button>
      </div>

      {/* CRM Statistics Board */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Konsumen</span>
            <strong className="text-lg font-black font-mono text-slate-800 leading-tight">{totalCustomersCount} Orang</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <CreditCard size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pelanggan Berhutang</span>
            <strong className="text-lg font-black font-mono text-rose-600 leading-tight">{totalCustomersWithDebt} Orang</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <DollarSign size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Hutang Buku CRM</span>
            <strong className="text-lg font-black font-mono text-amber-600 leading-tight">{formatRupiah(overallDebt)}</strong>
          </div>
        </div>
      </div>

      {/* CRM Table */}
      <div className="bg-white rounded-[18px] border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                <th className="py-3 pl-5">Nama & Kontak Pelanggan</th>
                <th className="py-3 text-right hidden sm:table-cell">Batas Kredit</th>
                <th className="py-3 text-right hidden sm:table-cell">Total Belanja</th>
                <th className="py-3 text-right">Sisa Hutang</th>
                <th className="py-3 text-center pr-5">Aksi Settle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50/50 text-xs">
              {filteredCustomers.map((cust) => {
                const hasDebt = cust.totalDebt > 0;
                return (
                  <tr key={cust.id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Name, avatar, and contact inline for mobile density */}
                    <td className="py-3.5 pl-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center shrink-0 border border-slate-200 bg-slate-50">
                          {cust.avatar && (cust.avatar.startsWith('data:') || cust.avatar.startsWith('http') || cust.avatar.startsWith('/')) ? (
                            <img src={cust.avatar} alt={cust.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className={`w-full h-full flex items-center justify-center text-xs font-bold font-mono ${cust.avatarColor || 'bg-slate-500 text-white'}`}>
                              {cust.avatar || cust.name.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-800 leading-tight truncate">{cust.name}</h4>
                          <span className="text-[9px] text-slate-400 font-bold font-mono block mt-0.5">{cust.id}</span>
                          
                          {/* Phone & email display inside cell to save table space on mobile */}
                          <div className="flex flex-col gap-0.5 mt-1 sm:hidden">
                            <span className="text-[10px] text-slate-500 font-bold font-mono flex items-center gap-1">
                              <Phone size={9} />
                              {cust.phone}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Credit Limit - Hidden on mobile */}
                    <td className="py-3.5 text-right font-semibold text-slate-600 font-mono hidden sm:table-cell">
                      {formatRupiah(cust.creditLimit)}
                    </td>

                    {/* Total spent - Hidden on mobile */}
                    <td className="py-3.5 text-right font-black text-slate-800 font-mono hidden sm:table-cell">
                      {formatRupiah(cust.totalSpent)}
                    </td>

                    {/* Sisa Hutang - Highlighted nicely */}
                    <td className={`py-3.5 text-right font-black font-mono ${hasDebt ? 'text-amber-600' : 'text-slate-400'}`}>
                      {hasDebt ? formatRupiah(cust.totalDebt) : 'Lunas'}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 pr-5">
                      <div className="flex items-center justify-center gap-2">
                        {hasDebt ? (
                          <button
                            onClick={() => setPayDebtCustomerId(cust.id)}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-800 border border-amber-200 text-[10px] font-bold rounded-lg cursor-pointer flex items-center gap-1 transition-all"
                          >
                            <UserCheck size={11} />
                            Bayar
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-300">Selesai</span>
                        )}
                        {onDeleteCustomer && (
                          <button
                            onClick={() => onDeleteCustomer(cust.id)}
                            className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                            title="Hapus Konsumen"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl border border-slate-100 animate-scaleIn">
            <h3 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2">
              <Users size={18} className="text-emerald-600" />
              Registrasi Anggota Baru
            </h3>
            
            <form onSubmit={handleCreateCustomer} className="space-y-4">
              {/* Avatar Upload */}
              <div className="flex flex-col items-center justify-center py-2 bg-slate-50 rounded-2xl border border-slate-100/50 gap-2">
                <div className="relative group">
                  <div className="w-14 h-14 rounded-full overflow-hidden border border-slate-200 bg-white shadow-inner flex items-center justify-center">
                    {avatar ? (
                      <img src={avatar} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-slate-400 font-bold text-lg">👤</span>
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 p-1 bg-emerald-600 rounded-full text-white cursor-pointer hover:bg-emerald-700 active:scale-95 transition-all shadow-xs">
                    <Camera size={10} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Unggah Foto Profil (Opsional)</span>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  placeholder="Nama lengkap pelanggan..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nomor Telepon *</label>
                <input
                  type="tel"
                  required
                  placeholder="Contoh: 0812XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Alamat Email (Opsional)</label>
                <input
                  type="email"
                  placeholder="Alamat email..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Batas Hutang / Kredit Buku (IDR) *</label>
                <input
                  type="number"
                  required
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800"
                />
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Simpan Anggota
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settle Debt Modal */}
      {payDebtCustomerId && activePayDebtCustomer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl border border-slate-100">
            <h3 className="text-sm font-black text-slate-800 mb-2 flex items-center gap-2">
              <CreditCard size={18} className="text-amber-600" />
              Settle Buku Hutang
            </h3>
            <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
              Pelanggan <strong className="font-bold text-slate-700">{activePayDebtCustomer.name}</strong> memiliki sisa tunggakan sebesar <strong className="font-black text-slate-700 font-mono">{formatRupiah(activePayDebtCustomer.totalDebt)}</strong>.
            </p>

            <form onSubmit={handleSettleDebt} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Jumlah Setoran Bayar (IDR) *</label>
                <input
                  type="number"
                  required
                  placeholder="Jumlah setoran kas..."
                  max={activePayDebtCustomer.totalDebt}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold font-mono focus:ring-1 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPayDebtCustomerId(null)}
                  className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Konfirmasi Setor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
