import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Search, 
  User, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  QrCode, 
  CheckCircle,
  FileText
} from 'lucide-react';
import { Product, Customer } from '../types';
import { formatRupiah, formatNumber } from '../utils';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CashierViewProps {
  products: Product[];
  customers: Customer[];
  onCheckout: (checkoutData: {
    items: CartItem[];
    customerId: string;
    paymentMethod: 'Cash' | 'QRIS' | 'Transfer' | 'Credit';
  }) => void;
}

export default function CashierView({
  products,
  customers,
  onCheckout
}: CashierViewProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(''); // empty means 'Umum (Walk-In)'
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'QRIS' | 'Transfer' | 'Credit'>('Cash');
  const [checkoutSuccessMessage, setCheckoutSuccessMessage] = useState<string | null>(null);

  // Filter available products (only positive stock or show they're out)
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code.includes(searchTerm) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return; // out of stock
    
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      
      if (existingItem) {
        // Guard against adding more than stock
        if (existingItem.quantity >= product.stock) return prevCart;
        return prevCart.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      } else {
        return [...prevCart, { product, quantity: 1 }];
      }
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          const maxStock = item.product.stock;
          
          if (newQty <= 0) return null;
          if (newQty > maxStock) return item; // limit to stock
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter((item): item is CartItem => item !== null);
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const taxPercent = 11; // 11% PPN
  const taxAmount = Math.round(subtotal * (taxPercent / 100));
  const totalAmount = subtotal + taxAmount;

  // Credit limits validation
  const activeCustomer = customers.find(c => c.id === selectedCustomerId);
  const isCreditAllowed = activeCustomer 
    ? (activeCustomer.creditLimit - activeCustomer.totalDebt) >= totalAmount 
    : false;

  const isCheckoutDisabled = cart.length === 0 || 
    (paymentMethod === 'Credit' && (!selectedCustomerId || !isCreditAllowed));

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCheckoutDisabled) return;

    onCheckout({
      items: cart,
      customerId: selectedCustomerId,
      paymentMethod
    });

    setCheckoutSuccessMessage(`🎉 Pembayaran Sukses! Transaksi sebesar ${formatRupiah(totalAmount)} berhasil dicatat.`);
    clearCart();
    setSelectedCustomerId('');
    setPaymentMethod('Cash');

    setTimeout(() => {
      setCheckoutSuccessMessage(null);
    }, 6000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fadeIn">
      
      {/* Product Catalog (Left Side - 7 Cols) */}
      <div className="lg:col-span-7 space-y-4">
        
        {/* Search header */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Ketik nama sembako, kategori, atau scan barcode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold shadow-xs focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Success Banner */}
        {checkoutSuccessMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle className="text-emerald-600 shrink-0" size={18} />
            {checkoutSuccessMessage}
          </div>
        )}

        {/* Product items Grid list */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[580px] overflow-y-auto scrollbar-none pr-1">
          {filteredProducts.map((p) => {
            const isOutOfStock = p.stock <= 0;
            const cartQty = cart.find(item => item.product.id === p.id)?.quantity || 0;
            const remainingStock = p.stock - cartQty;

            return (
              <button
                key={p.id}
                disabled={isOutOfStock || remainingStock <= 0}
                onClick={() => addToCart(p)}
                className={`
                  bg-white p-4 rounded-2xl border text-left flex flex-col justify-between h-36 transition-all relative cursor-pointer group
                  ${(isOutOfStock || remainingStock <= 0)
                    ? 'opacity-55 cursor-not-allowed border-slate-100 bg-slate-50/50'
                    : 'border-slate-100 hover:border-emerald-500/30 hover:shadow-md'
                  }
                `}
              >
                <div>
                  <span className="text-[9px] bg-slate-50 border border-slate-100 text-slate-400 font-bold px-2 py-0.5 rounded-md font-mono">{p.id}</span>
                  <h4 className="font-bold text-slate-800 text-[11px] leading-tight mt-1.5 group-hover:text-emerald-700 transition-colors">{p.name}</h4>
                  <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{p.category}</span>
                </div>

                <div className="flex items-end justify-between mt-3">
                  <span className="font-black text-slate-800 font-mono text-[11px]">{formatRupiah(p.price)}</span>
                  <span className={`text-[9px] font-bold ${remainingStock <= 5 ? 'text-rose-500 font-extrabold' : 'text-slate-400'}`}>
                    {remainingStock <= 0 ? 'Habis' : `Stok: ${remainingStock} ${p.unit}`}
                  </span>
                </div>

                {cartQty > 0 && (
                  <span className="absolute top-2 right-2 bg-emerald-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black border-2 border-white shadow-sm">
                    {cartQty}
                  </span>
                )}
              </button>
            );
          })}
        </div>

      </div>

      {/* Shopping Cart Register (Right Side - 5 Cols) */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex flex-col justify-between h-[640px]">
        
        {/* Header */}
        <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <ShoppingCart size={15} className="text-emerald-600" />
            Keranjang Belanja
          </h3>
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-[10px] font-bold text-rose-500 hover:text-rose-700 hover:underline cursor-pointer"
            >
              Kosongkan
            </button>
          )}
        </div>

        {/* Scrollable list of items */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50 max-h-[220px] scrollbar-none py-1">
          {cart.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-medium space-y-1">
              <ShoppingCart size={24} className="mx-auto text-slate-200 mb-2" />
              <p>Keranjang belanja masih kosong.</p>
              <p className="text-[10px] text-slate-300 font-semibold">Klik produk di sebelah kiri untuk memasukkan barang.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} className="py-3 flex items-center justify-between">
                <div className="min-w-0 pr-2">
                  <h4 className="font-bold text-slate-800 text-[11px] truncate leading-tight">{item.product.name}</h4>
                  <span className="text-[10px] text-slate-400 font-bold font-mono mt-0.5 block">{formatRupiah(item.product.price)} / {item.product.unit}</span>
                </div>
                
                <div className="flex items-center gap-3 shrink-0">
                  {/* Quantity adjusts */}
                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 p-1 rounded-xl">
                    <button
                      onClick={() => updateQuantity(item.product.id, -1)}
                      className="p-1 hover:bg-white active:bg-slate-100 rounded-md text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      <Minus size={10} />
                    </button>
                    <span className="font-bold text-xs px-2 text-slate-800 font-mono">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, 1)}
                      className="p-1 hover:bg-white active:bg-slate-100 rounded-md text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      <Plus size={10} />
                    </button>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-1 text-slate-300 hover:text-rose-600 rounded-md cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pricing, Customer selector, Payment options */}
        <div className="border-t border-slate-100 pt-4 space-y-4 bg-slate-50/50 p-4 rounded-2xl mt-4">
          
          {/* Customer selector */}
          <div>
            <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1.5">Penetapan Pembeli CRM</label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full bg-white border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 text-slate-700"
            >
              <option value="">Umum (Walk-In / Walk-In Customer)</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.status}) — Sisa Limit: {formatRupiah(c.creditLimit - c.totalDebt)}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Method selector */}
          <div>
            <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">Metode Pembayaran Kasir</label>
            <div className="grid grid-cols-4 gap-1.5">
              {([
                { id: 'Cash', label: 'Cash' },
                { id: 'QRIS', label: 'QRIS' },
                { id: 'Transfer', label: 'Transfer' },
                { id: 'Credit', label: 'Tempo' }
              ] as const).map(pm => {
                const isSelected = paymentMethod === pm.id;
                const isTempo = pm.id === 'Credit';
                const isTempoDisabled = isTempo && (!selectedCustomerId || !isCreditAllowed);

                return (
                  <button
                    key={pm.id}
                    type="button"
                    disabled={isTempoDisabled}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`
                      py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5
                      ${isSelected 
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/10' 
                        : isTempoDisabled
                          ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed opacity-55'
                          : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                      }
                    `}
                  >
                    {pm.label}
                  </button>
                );
              })}
            </div>
            {paymentMethod === 'Credit' && selectedCustomerId && !isCreditAllowed && (
              <span className="text-[9px] font-bold text-rose-500 mt-1 block">⚠️ Limit piutang pelanggan tidak mencukupi!</span>
            )}
            {paymentMethod === 'Credit' && !selectedCustomerId && (
              <span className="text-[9px] font-bold text-slate-400 mt-1 block">⚠️ Pembayaran tempo mewajibkan pemilihan anggota CRM.</span>
            )}
          </div>

          {/* Checkout Math calculation */}
          <div className="space-y-1.5 text-xs pt-2 border-t border-slate-200 border-dashed">
            <div className="flex justify-between text-slate-500 font-semibold">
              <span>Subtotal Item:</span>
              <span className="font-mono">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500 font-semibold">
              <span>PPN Fiskal (11%):</span>
              <span className="font-mono">{formatRupiah(taxAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-800 font-black text-sm pt-2 border-t border-slate-200/60">
              <span>TOTAL INVOICE:</span>
              <span className="text-emerald-600 font-mono">{formatRupiah(totalAmount)}</span>
            </div>
          </div>

        </div>

        {/* Action Button */}
        <button
          onClick={handlePay}
          disabled={isCheckoutDisabled}
          className={`
            w-full py-3.5 mt-4 text-xs font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer
            ${isCheckoutDisabled
              ? 'bg-slate-100 border border-slate-100 text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white shadow-emerald-600/10 border border-emerald-600'
            }
          `}
        >
          <FileText size={15} />
          Bayar & Selesaikan Transaksi
        </button>

      </div>

    </div>
  );
}
