import React, { useEffect, useState } from 'react';
import { Download, Menu, ShoppingCart, Bell } from 'lucide-react';

interface NavbarProps {
  activePage: string;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  onQuickPOS: () => void;
}

export default function Navbar({
  activePage,
  isMobileOpen,
  setIsMobileOpen,
  onQuickPOS
}: NavbarProps) {
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };
  
  // Clean titles mapped from page id
  const pageTitles: Record<string, string> = {
    dashboard: 'Dashboard Utama',
    foto_catatan: 'Pencatat Buku Foto (OCR AI)',
    kasir: 'Mesin Kasir Ritel',
    pelanggan: 'Manajemen Pelanggan & Keanggotaan',
    produk: 'Inventori & Stok Gudang',
    hutang: 'Catatan Piutang & Kredit Pelanggan',
    danapinjam: 'Sistem Pinjaman Kas Tunai',
    ppob: 'Topup Pulsa & PPOB Gateway',
    laporan: 'Grafik Keuangan Laba Rugi',
    pengeluaran: 'Beban Pengeluaran Toko',
    supplier: 'Pemasok & Distributor Sembako',
    pengguna: 'Hak Akses & Petugas Kasir',
    pengaturan: 'Konfigurasi Sistem Utama'
  };

  const currentTitle = pageTitles[activePage] || 'Menu MarStore';

  return (
    <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4 flex items-center justify-between z-20 shrink-0">
      
      {/* Title & Burger Menu */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="p-2 -ml-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-xl md:hidden cursor-pointer"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="text-sm font-bold text-slate-800 md:text-base leading-none">
            {currentTitle}
          </h2>
          <p className="text-[10px] text-slate-400 font-medium mt-1 hidden sm:block">
            Pemberi: Ibrahim Mariez (Owner) • 6 Juli 2026 UTC
          </p>
        </div>
      </div>

      {/* Quick Action Button & Avatar */}
      <div className="flex items-center gap-3">
        {installPrompt && (
          <button
            onClick={handleInstallApp}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={13} />
            <span className="hidden sm:inline">Download App</span>
          </button>
        )}
        
        {/* Quick Launch POS Cashier */}
        {activePage !== 'kasir' && (
          <button
            onClick={onQuickPOS}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 text-[11px] font-bold rounded-xl border border-emerald-100 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingCart size={13} />
            <span className="hidden sm:inline">Mesin Kasir POS</span>
          </button>
        )}

        {/* Notifications Icon (Aesthetic) */}
        <button className="p-2 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-xl hidden sm:block relative cursor-pointer">
          <Bell size={18} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full border border-white" />
        </button>

        {/* User profile avatar info */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-100">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs border border-slate-200">
            IM
          </div>
          <div className="text-left hidden lg:block leading-tight">
            <span className="block text-[11px] font-bold text-slate-800">Ibrahim Mariez</span>
            <span className="block text-[9px] text-emerald-600 font-bold uppercase tracking-wider">Owner</span>
          </div>
        </div>

      </div>

    </header>
  );
}
