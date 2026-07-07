import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Tag, 
  AlertTriangle,
  Grid,
  Filter,
  Layers,
  Sparkles,
  RefreshCw,
  TrendingUp,
  Camera,
  FileText,
  Check
} from 'lucide-react';
import { Product } from '../types';
import { formatRupiah, formatNumber } from '../utils';

interface ProductViewProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateStock: (productId: string, newStock: number, newCostPrice?: number, newPrice?: number) => void;
}

export default function ProductView({
  products,
  onAddProduct,
  onUpdateStock
}: ProductViewProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [isAddOpen, setIsAddOpen] = useState(false);

  // New product form
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Sembako');
  const [price, setPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [unit, setUnit] = useState('Pcs');

  // Stock update quick input modal
  const [adjustStockProductId, setAdjustStockProductId] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustType, setAdjustType] = useState<'add' | 'set'>('add');

  // Receipt OCR / Barcode Struk Scanner states
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [receiptText, setReceiptText] = useState('');
  const [parsedItems, setParsedItems] = useState<{
    productId: string;
    productName: string;
    category: string;
    qty: number;
    costPrice: number;
    sellingPrice: number;
  }[]>([]);
  const [scannerSuccess, setScannerSuccess] = useState<string | null>(null);

  const handleParseReceipt = () => {
    if (!receiptText.trim()) return;

    const lines = receiptText.split('\n');
    const results: typeof parsedItems = [];

    lines.forEach(line => {
      // Find matching product in database
      const matchedProd = products.find(p => 
        line.toLowerCase().includes(p.name.toLowerCase()) ||
        p.name.toLowerCase().split(' ').every(word => word.length <= 2 || line.toLowerCase().includes(word))
      );

      if (matchedProd) {
        // Extract quantity: looks for pattern "10 x", "x10", "10 bks", or just an isolated low number
        let qty = 1;
        const qtyMatch = line.match(/(?:^|\s|x)(\d{1,2})(?:\s|x|Pcs|pcs|bks|bks\s|$)/i) || line.match(/(\d{1,2})\s*x/i);
        if (qtyMatch) {
          qty = Number(qtyMatch[1]);
        }

        // Extract Cost Price / HPP: looks for larger numbers like 20000, 31500, etc.
        let detectedHPP = matchedProd.costPrice;
        const priceMatches = line.match(/\d[\d.,]{3,}/g);
        if (priceMatches && priceMatches.length > 0) {
          const cleanPrice = Number(priceMatches[0].replace(/[.,]/g, ''));
          if (cleanPrice > 500 && cleanPrice !== qty) {
            detectedHPP = cleanPrice;
          }
        }

        // Margins: cigarettes get exactly 3000 profit! Others get 15% margin
        const isRokok = matchedProd.category === 'Rokok';
        const sellingPrice = isRokok ? (detectedHPP + 3000) : Math.round(detectedHPP * 1.15);

        if (!results.some(r => r.productId === matchedProd.id)) {
          results.push({
            productId: matchedProd.id,
            productName: matchedProd.name,
            category: matchedProd.category,
            qty,
            costPrice: detectedHPP,
            sellingPrice
          });
        }
      }
    });

    setParsedItems(results);
  };

  const handleConfirmScanResults = () => {
    if (parsedItems.length === 0) return;

    parsedItems.forEach(item => {
      const existingProd = products.find(p => p.id === item.productId);
      if (existingProd) {
        const targetStock = existingProd.stock + item.qty;
        onUpdateStock(item.productId, targetStock, item.costPrice, item.sellingPrice);
      }
    });

    setParsedItems([]);
    setReceiptText('');
    setScannerSuccess(`Berhasil menambah stok dan memperbarui HPP untuk ${parsedItems.length} produk secara otomatis!`);
    setTimeout(() => setScannerSuccess(null), 5000);
  };

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !costPrice) return;
    
    // Auto generate code if empty
    const finalCode = code || Math.floor(Math.random() * 9000000000000 + 1000000000000).toString();

    onAddProduct({
      code: finalCode,
      name,
      category,
      price: Number(price),
      costPrice: Number(costPrice),
      stock: Number(stock),
      unit
    });

    // Reset
    setCode('');
    setName('');
    setCategory('Sembako');
    setPrice('');
    setCostPrice('');
    setStock('10');
    setUnit('Pcs');
    setIsAddOpen(false);
  };

  const handleStockAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustStockProductId || !adjustAmount) return;
    
    const prod = products.find(p => p.id === adjustStockProductId);
    if (!prod) return;

    let targetStock = Number(adjustAmount);
    if (adjustType === 'add') {
      targetStock = prod.stock + Number(adjustAmount);
    }

    if (targetStock < 0) targetStock = 0;

    onUpdateStock(adjustStockProductId, targetStock);
    setAdjustAmount('');
    setAdjustStockProductId(null);
  };

  // Get list of unique categories
  const categories = ['Semua', ...Array.from(new Set(products.map(p => p.category)))];

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.code.includes(searchTerm) || 
                          p.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const lowStockCount = products.filter(p => p.stock <= 5).length;
  const totalSku = products.length;
  const totalValuation = products.reduce((sum, p) => sum + (p.stock * p.price), 0);

  const activeAdjustProduct = products.find(p => p.id === adjustStockProductId);

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Search and Quick Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama produk atau tipe..."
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
          Tambah Produk Baru
        </button>
      </div>

      {/* Metrics Board */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Layers size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Produk Aktif</span>
            <strong className="text-lg font-black font-mono text-slate-800 leading-none">{totalSku} Barang</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertTriangle size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Stok Menipis (&le; 5)</span>
            <strong className="text-lg font-black font-mono text-amber-600 leading-none">{lowStockCount} Produk</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <TrendingUp size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Nilai Inventori (Harga Jual)</span>
            <strong className="text-lg font-black font-mono text-slate-800 leading-none">{formatRupiah(totalValuation)}</strong>
          </div>
        </div>
      </div>

      {/* DETEKSI STRUK BELANJA & TAMBAH STOK FUNGSIONAL */}
      <div className="bg-white p-5 rounded-[22px] border border-slate-100 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
              <Camera size={16} className="text-emerald-600" />
              Alat Pindai Struk Belanja (Barcode & HPP)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Pindai struk grosir atau barcode untuk mendeteksi otomatis harga beli (HPP) dan jumlah belanjaan, lalu update stok sekaligus.
            </p>
          </div>
          <button
            onClick={() => setIsScannerOpen(!isScannerOpen)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border ${
              isScannerOpen 
                ? 'bg-rose-50 border-rose-100 text-rose-700' 
                : 'bg-emerald-50 border-emerald-100 text-emerald-700'
            }`}
          >
            {isScannerOpen ? 'Tutup Scanner' : 'Buka Scanner Struk'}
          </button>
        </div>

        {scannerSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200/40 text-emerald-800 rounded-xl text-xs font-bold">
            🎉 {scannerSuccess}
          </div>
        )}

        {isScannerOpen && (
          <div className="border-t border-slate-50 pt-4 space-y-4 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Presets and text input */}
              <div className="md:col-span-1 space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Pilih Simulasi Struk Grosir</label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const txt = `=== GROSIR DJATI ROEMAH ===\nTanggal: 2026-07-06\n-------------------------\nDji Sam Soe   10 Pcs @ 20000 = Rp 200000\nDjarum 76     20 Pcs @ 15000 = Rp 300000\n=========================\nTOTAL: Rp 500000`;
                      setReceiptText(txt);
                    }}
                    className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-100 text-left rounded-xl transition-all cursor-pointer"
                  >
                    <span className="text-[11px] font-black text-slate-700 block">Stok Grosir Rokok Djati</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">10x Sam Soe (@20k), 20x Djarum 76 (@15k)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const txt = `=== AGEN SEMBAKO MARIBAYA ===\nTanggal: 2026-07-06\n-------------------------\nMinyak Goreng Bimoli 2L  5 Pcs @ 31500  = Rp 157500\nIndomie Goreng Spesial   40 Pcs @ 2600  = Rp 104000\n=========================\nTOTAL: Rp 261500`;
                      setReceiptText(txt);
                    }}
                    className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-100 text-left rounded-xl transition-all cursor-pointer"
                  >
                    <span className="text-[11px] font-black text-slate-700 block">Stok Sembako Maribaya</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">5x Bimoli (@31.5k), 40x Indomie (@2.6k)</span>
                  </button>
                </div>

                <div className="pt-2">
                  <span className="text-[9px] text-slate-400 font-bold block leading-normal">
                    * Klik salah satu simulasi di atas atau ketik/tempel teks struk fisik belanjaan Anda di kolom sebelah kanan untuk memindai otomatis.
                  </span>
                </div>
              </div>

              {/* Textarea Scanned Area */}
              <div className="md:col-span-2 space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Hasil OCR / Scan Teks Struk</label>
                <textarea
                  rows={6}
                  placeholder="Isi teks struk belanjaan di sini (Contoh: Dji Sam Soe 10 Pcs @ 20000)..."
                  value={receiptText}
                  onChange={(e) => setReceiptText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs font-mono font-semibold focus:ring-1 focus:ring-emerald-500"
                />
                
                <button
                  type="button"
                  onClick={handleParseReceipt}
                  disabled={!receiptText.trim()}
                  className={`w-full py-2.5 text-xs font-black rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                    receiptText.trim() 
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <FileText size={14} />
                  Mulai Deteksi HPP & Jumlah Belanjaan
                </button>
              </div>

            </div>

            {/* Parse results preview table */}
            {parsedItems.length > 0 && (
              <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-xs font-black text-slate-700">Hasil Deteksi Item & Auto-Fill HPP</h4>
                  <span className="text-[9px] font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase">
                    {parsedItems.length} Item Terdeteksi
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-[9px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                        <th className="pb-2">Nama Produk</th>
                        <th className="pb-2 text-center">Jumlah Belanja</th>
                        <th className="pb-2 text-right">HPP Baru (Beli)</th>
                        <th className="pb-2 text-right">Harga Jual Baru</th>
                        <th className="pb-2 text-center">Margin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {parsedItems.map((item, idx) => {
                        const isRokok = item.category === 'Rokok';
                        const profit = item.sellingPrice - item.costPrice;

                        return (
                          <tr key={item.productId} className="hover:bg-slate-50/50">
                            <td className="py-2.5 font-bold text-slate-800">{item.productName}</td>
                            
                            {/* Editable qty */}
                            <td className="py-2.5 text-center">
                              <input
                                type="number"
                                value={item.qty}
                                onChange={(e) => {
                                  const updated = [...parsedItems];
                                  updated[idx].qty = Number(e.target.value);
                                  setParsedItems(updated);
                                }}
                                className="w-12 bg-white border border-slate-200 rounded px-1.5 py-0.5 text-center font-bold text-xs"
                              />
                            </td>

                            {/* Editable HPP */}
                            <td className="py-2.5 text-right">
                              <input
                                type="number"
                                value={item.costPrice}
                                onChange={(e) => {
                                  const updated = [...parsedItems];
                                  const newCost = Number(e.target.value);
                                  updated[idx].costPrice = newCost;
                                  // Reapply category specific margins
                                  updated[idx].sellingPrice = isRokok ? (newCost + 3000) : Math.round(newCost * 1.15);
                                  setParsedItems(updated);
                                }}
                                className="w-20 bg-white border border-slate-200 rounded px-1.5 py-0.5 text-right font-mono text-xs font-bold"
                              />
                            </td>

                            {/* Editable Selling Price */}
                            <td className="py-2.5 text-right">
                              <input
                                type="number"
                                value={item.sellingPrice}
                                onChange={(e) => {
                                  const updated = [...parsedItems];
                                  updated[idx].sellingPrice = Number(e.target.value);
                                  setParsedItems(updated);
                                }}
                                className="w-20 bg-white border border-slate-200 rounded px-1.5 py-0.5 text-right font-mono text-xs font-bold text-slate-800"
                              />
                            </td>

                            {/* Margin rule display */}
                            <td className="py-2.5 text-center">
                              {isRokok ? (
                                <span className="inline-block text-[8px] bg-emerald-100 text-emerald-800 font-extrabold px-1.5 py-0.5 rounded">
                                  Tetap +Rp3.000
                                </span>
                              ) : (
                                <span className="inline-block text-[8px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded font-mono">
                                  +{formatRupiah(profit)}
                                </span>
                              )}
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setParsedItems([])}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmScanResults}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <Check size={14} />
                    Konfirmasi Masuk Gudang & Update HPP
                  </button>
                </div>

              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Tabs list */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`
              px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer
              ${selectedCategory === cat 
                ? 'bg-white text-slate-800 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
              }
            `}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-[18px] border border-slate-100 shadow-xs overflow-hidden">
        {/* Desktop Table (hidden on mobile) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                <th className="py-3 pl-5">Informasi Produk</th>
                <th className="py-3">Kategori</th>
                <th className="py-3 text-right">Harga Modal (HPP)</th>
                <th className="py-3 text-right">Harga Jual</th>
                <th className="py-3 text-center">Persediaan Stok</th>
                <th className="py-3 text-center pr-5">Aksi Stok</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50/50 text-xs">
              {filteredProducts.map((p) => {
                const isLowStock = p.stock <= 5;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Name */}
                    <td className="py-3.5 pl-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-50 text-slate-500 flex items-center justify-center border border-slate-100 shrink-0">
                          <Package size={18} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 leading-tight">{p.name}</h4>
                          <span className="text-[10px] text-slate-400 font-bold font-mono block mt-0.5">{p.id}</span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 font-semibold text-slate-600">
                      {p.category}
                    </td>

                    {/* Cost Price */}
                    <td className="py-3.5 text-right font-medium text-slate-400 font-mono">
                      {formatRupiah(p.costPrice)}
                    </td>

                    {/* Price */}
                    <td className="py-3.5 text-right font-black text-slate-800 font-mono">
                      {formatRupiah(p.price)}
                    </td>

                    {/* Stock count */}
                    <td className="py-3.5 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span className={`font-black font-mono text-sm leading-tight ${isLowStock ? 'text-rose-600 font-extrabold' : 'text-slate-800'}`}>
                          {p.stock}
                        </span>
                        <span className="text-[9px] text-slate-400 font-semibold">{p.unit}</span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 text-center pr-5">
                      <button
                        onClick={() => setAdjustStockProductId(p.id)}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 border border-slate-200 text-[10px] font-bold rounded-lg cursor-pointer flex items-center gap-1 mx-auto animate-pulse-slow"
                      >
                        <RefreshCw size={11} />
                        Ubah Stok
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile List (compact card style, visible on mobile) */}
        <div className="block md:hidden p-4 space-y-3 divide-y divide-slate-100 bg-white">
          {filteredProducts.map((p, idx) => {
            const isLowStock = p.stock <= 5;
            return (
              <div key={p.id} className={`flex flex-col gap-2.5 ${idx > 0 ? 'pt-3.5' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-500 flex items-center justify-center border border-slate-100 shrink-0">
                      <Package size={14} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-800 text-xs truncate leading-tight">{p.name}</h4>
                      <span className="text-[9px] text-slate-400 font-mono font-bold block mt-0.5">{p.id} • {p.category}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      isLowStock ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600'
                    }`}>
                      Stok: {p.stock} {p.unit}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 bg-slate-50/50 rounded-xl p-2 border border-slate-100 text-center gap-1">
                  <div>
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block">HPP (Beli)</span>
                    <span className="text-xs font-bold font-mono text-slate-500">{formatRupiah(p.costPrice)}</span>
                  </div>
                  <div>
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block">Harga Jual</span>
                    <span className="text-xs font-black font-mono text-slate-800">{formatRupiah(p.price)}</span>
                  </div>
                </div>

                <button
                  onClick={() => setAdjustStockProductId(p.id)}
                  className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RefreshCw size={11} />
                  Ubah Stok Produk
                </button>
              </div>
            );
          })}
          {filteredProducts.length === 0 && (
            <div className="text-center py-6 text-slate-400 text-xs">
              Tidak ada produk yang ditemukan.
            </div>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl border border-slate-100">
            <h3 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2">
              <Package size={18} className="text-emerald-600" />
              Tambah Produk Inventori
            </h3>
            
            <form onSubmit={handleAddProductSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nama Produk *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Beras Raja Lele 5kg..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Kategori *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                  >
                    <option value="Sembako">Sembako</option>
                    <option value="Minuman">Minuman</option>
                    <option value="Mie Instan">Mie Instan</option>
                    <option value="Susu & Olahan">Susu & Olahan</option>
                    <option value="Minyak & Mentega">Minyak & Mentega</option>
                    <option value="Alat Tulis">Alat Tulis</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Satuan Unit</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Harga Beli (HPP) *</label>
                  <input
                    type="number"
                    required
                    placeholder="Harga beli..."
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Harga Jual *</label>
                  <input
                    type="number"
                    required
                    placeholder="Harga jual..."
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Stok Awal</label>
                <input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-mono"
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
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {adjustStockProductId && activeAdjustProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-[18px] max-w-sm w-full shadow-2xl border border-slate-100">
            <h3 className="text-sm font-black text-slate-800 mb-2">
              Ubah Stok Produk
            </h3>
            <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
              Sesuaikan jumlah ketersediaan fisik untuk produk <strong className="font-bold text-slate-700">{activeAdjustProduct.name}</strong> (Stok saat ini: <strong className="font-black font-mono">{activeAdjustProduct.stock} {activeAdjustProduct.unit}</strong>).
            </p>

            <form onSubmit={handleStockAdjustment} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Metode Penyesuaian</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustType('add')}
                    className={`py-2 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                      adjustType === 'add' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-slate-50 text-slate-500 border-slate-100'
                    }`}
                  >
                    Tambah (+ X)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType('set')}
                    className={`py-2 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                      adjustType === 'set' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-slate-50 text-slate-500 border-slate-100'
                    }`}
                  >
                    Atur Total (= X)
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Jumlah Unit *</label>
                <input
                  type="number"
                  required
                  placeholder="Ketik nilai penyesuaian..."
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold font-mono focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustStockProductId(null)}
                  className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200/50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Konfirmasi Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
