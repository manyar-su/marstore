import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Users, 
  Package, 
  CreditCard, 
  Coins, 
  Zap, 
  BarChart3, 
  TrendingDown, 
  Truck, 
  UserCog, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Store,
  X,
  Camera,
  MessageCircleMore
} from 'lucide-react';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export default function Sidebar({
  activePage,
  setActivePage,
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, category: 'UTAMA' },
    { id: 'foto_catatan', label: 'Foto Catatan Buku', icon: Camera, category: 'UTAMA' },
    { id: 'kasir', label: 'Mesin Kasir POS', icon: ShoppingCart, category: 'UTAMA' },
    
    { id: 'pelanggan', label: 'Pelanggan / CRM', icon: Users, category: 'MANAJEMEN' },
    { id: 'produk', label: 'Inventori Produk', icon: Package, category: 'MANAJEMEN' },
    
    { id: 'hutang', label: 'Tagihan Piutang', icon: CreditCard, category: 'FINANSIAL' },
    { id: 'wpa', label: 'WPA Center', icon: MessageCircleMore, category: 'FINANSIAL' },
    { id: 'danapinjam', label: 'Dana Pinjam Tunai', icon: Coins, category: 'FINANSIAL' },
    { id: 'pengeluaran', label: 'Beban Pengeluaran', icon: TrendingDown, category: 'FINANSIAL' },
    { id: 'ppob', label: 'Topup & PPOB', icon: Zap, category: 'FINANSIAL' },
    
    { id: 'laporan', label: 'Analisis Laba Rugi', icon: BarChart3, category: 'SISTEM' },
    { id: 'pengguna', label: 'Petugas Ruko', icon: UserCog, category: 'SISTEM' },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings, category: 'SISTEM' },
  ];

  // Group items by category
  const categories = ['UTAMA', 'MANAJEMEN', 'FINANSIAL', 'SISTEM'];

  const handlePageSelect = (id: string) => {
    setActivePage(id);
    setIsMobileOpen(false); // Close mobile drawer on select
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-400 border-r border-slate-800">
      
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
            <Store size={18} />
          </div>
          {(!isCollapsed || isMobileOpen) && (
            <div className="min-w-0">
              <h1 className="text-sm font-black text-white leading-none tracking-wide">MARSTORE</h1>
              <span className="text-[10px] text-emerald-400 font-bold block mt-0.5">PREMIUM RETAIL</span>
            </div>
          )}
        </div>
        
        {/* Mobile close button */}
        {isMobileOpen && (
          <button 
            onClick={() => setIsMobileOpen(false)}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg md:hidden"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-none">
        {categories.map(cat => {
          const items = menuItems.filter(item => item.category === cat);
          return (
            <div key={cat} className="space-y-1.5">
              {(!isCollapsed || isMobileOpen) && (
                <h3 className="text-[9px] font-black tracking-widest text-slate-500 px-3 uppercase mb-2">
                  {cat}
                </h3>
              )}
              <div className="space-y-0.5">
                {items.map(item => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handlePageSelect(item.id)}
                      title={isCollapsed && !isMobileOpen ? item.label : undefined}
                      className={`
                        w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all duration-150 cursor-pointer
                        ${isActive 
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10' 
                          : 'hover:bg-slate-800/60 hover:text-slate-200 text-slate-400'
                        }
                      `}
                    >
                      <Icon size={16} className={isActive ? 'text-white' : 'text-slate-400'} />
                      {(!isCollapsed || isMobileOpen) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer / Collapse Button for Desktop */}
      <div className="p-4 border-t border-slate-800 shrink-0 hidden md:block">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full py-2 bg-slate-800/40 hover:bg-slate-800 border border-slate-800/80 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          {!isCollapsed && <span>Sembunyikan Menu</span>}
        </button>
      </div>

    </div>
  );

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className={`
        hidden md:block h-screen shrink-0 transition-all duration-300 ease-in-out sticky top-0 z-30
        ${isCollapsed ? 'w-[76px]' : 'w-[250px]'}
      `}>
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <aside className={`
        fixed top-0 bottom-0 left-0 w-[270px] z-50 md:hidden transform transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {sidebarContent}
      </aside>
    </>
  );
}
