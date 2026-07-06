import React, { useState } from 'react';
import { Calendar, AlertCircle, Send, CheckCircle2, Info } from 'lucide-react';
import { Customer } from '../types';
import { formatRupiah } from '../utils';

interface CalendarWidgetProps {
  customers: Customer[];
  onSendBill: (customer: Customer) => void;
}

export default function CalendarWidget({ customers, onSendBill }: CalendarWidgetProps) {
  const [simulatedSaturday, setSimulatedSaturday] = useState(false);
  
  // Real date info
  const today = new Date();
  const currentDayOfWeek = today.getDay(); // 0: Sunday, 6: Saturday
  const isRealSaturday = currentDayOfWeek === 6;
  const isSaturday = isRealSaturday || simulatedSaturday;

  // Calendar rendering helpers
  const year = today.getFullYear();
  const month = today.getMonth();
  
  // Get days in current month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Get first day of month (day of week)
  const firstDayIndex = new Date(year, month, 1).getDay();
  
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  // Calculate Saturday date of this week
  const getSaturdayDate = () => {
    const d = new Date(today);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 6); // adjust when day is sunday
    return new Date(d.setDate(diff));
  };

  const nextSaturdayDate = getSaturdayDate();

  // Find customers with active debt
  const debtors = customers.filter(c => c.totalDebt > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-white p-5 rounded-[22px] border border-slate-100 shadow-xs">
      
      {/* Column 1: Mini Calendar Widget (md:col-span-5) */}
      <div className="md:col-span-5 border-r border-slate-50 md:pr-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Calendar size={14} />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-800 tracking-tight">Kalender Penagihan</h4>
              <p className="text-[10px] text-slate-400 font-bold font-mono">{monthNames[month]} {year}</p>
            </div>
          </div>
          {/* Simulation Toggle */}
          <button
            onClick={() => setSimulatedSaturday(!simulatedSaturday)}
            className={`px-2 py-1 rounded-lg text-[9px] font-black tracking-wide uppercase transition-all cursor-pointer border ${
              simulatedSaturday
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-slate-50 border-slate-200/50 text-slate-500 hover:bg-slate-100'
            }`}
          >
            {simulatedSaturday ? 'Mode Sabtu: Aktif' : 'Simulasi Sabtu'}
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-y-2 text-center text-[10px]">
          {/* Days of week header */}
          {daysOfWeek.map((day, idx) => (
            <span key={day} className={`font-bold text-[9px] uppercase pb-1.5 ${idx === 6 ? 'text-rose-500' : 'text-slate-400'}`}>
              {day}
            </span>
          ))}

          {/* Empty spacer blocks for first day offset */}
          {Array.from({ length: firstDayIndex }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}

          {/* Month days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const isToday = dayNum === today.getDate();
            const dateObj = new Date(year, month, dayNum);
            const isSat = dateObj.getDay() === 6;

            return (
              <div 
                key={dayNum} 
                className="flex items-center justify-center"
              >
                <span className={`
                  w-6 h-6 flex items-center justify-center rounded-lg font-bold font-mono transition-all
                  ${isToday 
                    ? 'bg-emerald-600 text-white shadow-xs' 
                    : isSat 
                      ? 'text-rose-600 hover:bg-rose-50' 
                      : 'text-slate-700 hover:bg-slate-50'
                  }
                `}>
                  {dayNum}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Column 2: Billing Notification Area (md:col-span-7) */}
      <div className="md:col-span-7 flex flex-col justify-between">
        <div className="space-y-3.5">
          {isSaturday ? (
            // Saturday Billing Alert - Highly prominent
            <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-xl space-y-2.5">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="text-rose-600 shrink-0 mt-0.5" size={16} />
                <div>
                  <h5 className="text-xs font-black text-rose-800 uppercase tracking-wide">Notifikasi Tagihan Sabtu Pagi!</h5>
                  <p className="text-[11px] text-rose-600/90 font-medium leading-relaxed mt-0.5">
                    Hari ini adalah hari penagihan piutang mingguan ruko. Terdapat <strong className="font-bold">{debtors.length} konsumen</strong> yang memiliki tunggakan cicilan berjalan. Silakan kirimkan tagihan ke masing-masing melalui tombol WhatsApp di bawah.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            // Idle Notification State
            <div className="bg-slate-50/70 border border-slate-100 p-4 rounded-xl flex items-start gap-2.5">
              <Info className="text-slate-400 shrink-0 mt-0.5" size={16} />
              <div>
                <h5 className="text-xs font-bold text-slate-700">Jadwal Penagihan Mingguan</h5>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed mt-0.5">
                  Notifikasi tagihan otomatis akan aktif setiap hari **Sabtu Pagi**. Penagihan berikutnya dijadwalkan pada hari <strong className="text-slate-600">{nextSaturdayDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</strong>.
                </p>
              </div>
            </div>
          )}

          {/* Debt list or action items */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black tracking-wider text-slate-400 uppercase">Debitur Aktif Menunggu Tagihan</span>
              <span className="text-[10px] font-bold font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">{debtors.length} Orang</span>
            </div>

            {debtors.length === 0 ? (
              <div className="py-5 text-center bg-slate-50/40 rounded-xl border border-dashed border-slate-100">
                <CheckCircle2 size={20} className="text-emerald-500 mx-auto mb-1.5" />
                <span className="text-[10px] text-slate-400 font-bold block">Semua buku piutang lunas bersih!</span>
              </div>
            ) : (
              <div className="divide-y divide-slate-50 border border-slate-50 rounded-xl p-2 bg-slate-50/30 space-y-1.5">
                {debtors.map((debtor) => (
                  <div key={debtor.id} className="flex items-center justify-between text-xs py-1.5 px-2 bg-white rounded-lg border border-slate-100/50">
                    <div className="min-w-0">
                      <strong className="font-bold text-slate-700 block truncate">{debtor.name}</strong>
                      <span className="text-[9px] text-slate-400 font-bold font-mono">Tunggakan: {formatRupiah(debtor.totalDebt)}</span>
                    </div>
                    <button
                      onClick={() => onSendBill(debtor)}
                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[9px] font-black flex items-center gap-1 cursor-pointer shadow-xs transition-all"
                    >
                      <Send size={8} />
                      Tagih
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
