import React, { useMemo, useState } from 'react';
import { MessageCircle, Send, Users, Wallet, Phone, Copy, CheckCircle2 } from 'lucide-react';
import { Customer, Debt, Transaction } from '../types';
import { formatDateTime, formatRupiah } from '../utils';

interface WhatsAppCenterViewProps {
  customers: Customer[];
  debts: Debt[];
  transactions: Transaction[];
}

type AudienceFilter = 'debtors' | 'vip' | 'all';

const DEFAULT_TEMPLATE = [
  'Halo {name},',
  'Ini pengingat dari MarStore.',
  'Sisa tagihan Anda saat ini sebesar {debt}.',
  'Transaksi terakhir tercatat pada {lastTransaction}.',
  'Silakan balas chat ini jika ingin konfirmasi pembayaran atau cicilan.',
  'Terima kasih.'
].join('\n');

const normalizePhone = (phone: string) => {
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('08')) return `628${digits.slice(2)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  if (digits.startsWith('620')) return `62${digits.slice(3)}`;
  return digits;
};

const buildMessage = (template: string, customer: Customer, debtCount: number) =>
  template
    .replaceAll('{name}', customer.name)
    .replaceAll('{debt}', formatRupiah(customer.totalDebt))
    .replaceAll('{debtCount}', String(debtCount))
    .replaceAll('{status}', customer.status)
    .replaceAll('{lastTransaction}', customer.lastTransactionDate === '-' ? 'belum ada transaksi' : formatDateTime(customer.lastTransactionDate))
    .replaceAll('{phone}', customer.phone || '-');

export default function WhatsAppCenterView({
  customers,
  debts,
  transactions
}: WhatsAppCenterViewProps) {
  const [audience, setAudience] = useState<AudienceFilter>('debtors');
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const debtCountMap = useMemo(() => {
    const map = new Map<string, number>();
    debts.forEach((debt) => {
      if (debt.status !== 'Paid') {
        map.set(debt.customerId, (map.get(debt.customerId) || 0) + 1);
      }
    });
    return map;
  }, [debts]);

  const recipients = useMemo(() => {
    switch (audience) {
      case 'vip':
        return customers.filter((customer) => customer.status === 'VIP');
      case 'all':
        return customers;
      case 'debtors':
      default:
        return customers.filter((customer) => customer.totalDebt > 0);
    }
  }, [audience, customers]);

  const selectedCustomer = useMemo(() => {
    if (selectedCustomerId) {
      return recipients.find((customer) => customer.id === selectedCustomerId) || recipients[0] || null;
    }
    return recipients[0] || null;
  }, [recipients, selectedCustomerId]);

  const completedTransactions = transactions.filter((transaction) => transaction.status === 'Completed');
  const readyRecipients = recipients.filter((customer) => normalizePhone(customer.phone));
  const pendingRecipients = recipients.length - readyRecipients.length;

  const previewMessage = selectedCustomer
    ? buildMessage(template, selectedCustomer, debtCountMap.get(selectedCustomer.id) || 0)
    : template;

  const handleOpenWhatsApp = (customer: Customer) => {
    const message = buildMessage(template, customer, debtCountMap.get(customer.id) || 0);
    const phone = normalizePhone(customer.phone);
    const url = phone
      ? `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleCopyPreview = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (_error) {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white p-5 rounded-[20px] border border-slate-100 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black tracking-widest uppercase">
            <MessageCircle size={12} />
            WPA Center
          </div>
          <h3 className="text-sm font-bold text-slate-800 mt-3">WhatsApp Payment Assistant</h3>
          <p className="text-[11px] text-slate-400 mt-1 max-w-2xl">
            Kelola pengingat tagihan, template pesan, dan daftar penerima WhatsApp dari satu halaman operasional.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0 lg:min-w-[440px]">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Penerima Aktif</span>
            <p className="text-lg font-black text-slate-800 mt-1">{recipients.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Nomor Siap Pakai</span>
            <p className="text-lg font-black text-emerald-600 mt-1">{readyRecipients.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Transaksi Selesai</span>
            <p className="text-lg font-black text-slate-800 mt-1">{completedTransactions.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-6">
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-[20px] border border-slate-100 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Segmen Penerima</h4>
                <p className="text-[11px] text-slate-400 mt-1">Pilih kelompok yang ingin diproses di WhatsApp.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'debtors', label: 'Debitur', count: customers.filter((customer) => customer.totalDebt > 0).length },
                  { id: 'vip', label: 'VIP', count: customers.filter((customer) => customer.status === 'VIP').length },
                  { id: 'all', label: 'Semua', count: customers.length }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setAudience(item.id as AudienceFilter);
                      setSelectedCustomerId('');
                    }}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      audience === item.id
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.label} ({item.count})
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 overflow-hidden border border-slate-100 rounded-2xl">
              <div className="grid grid-cols-[minmax(0,1.4fr)_100px_140px_120px] bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <div className="px-4 py-3">Kontak</div>
                <div className="px-4 py-3 text-right">Piutang</div>
                <div className="px-4 py-3">Status Nomor</div>
                <div className="px-4 py-3 text-center">Aksi</div>
              </div>
              <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                {recipients.length === 0 && (
                  <div className="px-4 py-10 text-center text-sm font-semibold text-slate-400">
                    Belum ada penerima untuk segmen ini.
                  </div>
                )}
                {recipients.map((customer) => {
                  const phone = normalizePhone(customer.phone);
                  const unpaidCount = debtCountMap.get(customer.id) || 0;
                  const isSelected = selectedCustomer?.id === customer.id;

                  return (
                    <button
                      key={customer.id}
                      onClick={() => setSelectedCustomerId(customer.id)}
                      className={`w-full grid grid-cols-[minmax(0,1.4fr)_100px_140px_120px] text-left px-0 transition-colors ${
                        isSelected ? 'bg-emerald-50/70' : 'bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="px-4 py-3 min-w-0">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-black ${customer.avatarColor || 'bg-slate-200 text-slate-700'}`}>
                            {customer.avatar || customer.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">{customer.name}</p>
                            <p className="text-[11px] text-slate-400 font-mono truncate">
                              {customer.phone || 'Nomor belum diisi'}{unpaidCount > 0 ? ` | ${unpaidCount} catatan` : ''}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-end text-sm font-black text-slate-700">
                        {formatRupiah(customer.totalDebt)}
                      </div>
                      <div className="px-4 py-3 flex items-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black ${
                          phone ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          <Phone size={11} />
                          {phone ? 'Siap Kirim' : 'Butuh Nomor'}
                        </span>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-center">
                        <span className="text-[11px] font-bold text-slate-500">{customer.status}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[20px] border border-slate-100 shadow-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Template Pesan</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  Variabel tersedia: {'{name}'}, {'{debt}'}, {'{debtCount}'}, {'{status}'}, {'{lastTransaction}'}, {'{phone}'}.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 text-slate-500 text-[10px] font-bold">
                <Wallet size={12} />
                Pending tanpa nomor: {pendingRecipients}
              </div>
            </div>
            <textarea
              value={template}
              onChange={(event) => setTemplate(event.target.value)}
              className="mt-4 w-full min-h-[180px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Tulis template WhatsApp di sini"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-5 rounded-[20px] border border-slate-100 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Preview Pesan</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  Preview real-time berdasarkan kontak yang dipilih.
                </p>
              </div>
              <button
                onClick={handleCopyPreview}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <CheckCircle2 size={13} /> : <Copy size={13} />}
                {copied ? 'Tersalin' : 'Salin'}
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-950 text-emerald-100 p-4 min-h-[260px] whitespace-pre-wrap text-sm leading-relaxed">
              {previewMessage}
            </div>

            {selectedCustomer && (
              <div className="mt-4 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => handleOpenWhatsApp(selectedCustomer)}
                  className="flex-1 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send size={15} />
                  Kirim ke {selectedCustomer.name}
                </button>
                <button
                  onClick={() => {
                    const firstReady = readyRecipients[0];
                    if (firstReady) handleOpenWhatsApp(firstReady);
                  }}
                  className="flex-1 px-4 py-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Users size={15} />
                  Mulai Broadcast
                </button>
              </div>
            )}
          </div>

          <div className="bg-white p-5 rounded-[20px] border border-slate-100 shadow-xs">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Catatan Operasional</h4>
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">1. Susun penerima</p>
                <p className="text-sm font-semibold text-slate-700 mt-1">Pilih debitur, VIP, atau semua pelanggan.</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">2. Edit template</p>
                <p className="text-sm font-semibold text-slate-700 mt-1">Gunakan placeholder agar pesan tetap personal.</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">3. Kirim per kontak</p>
                <p className="text-sm font-semibold text-slate-700 mt-1">Pengiriman tetap memakai WhatsApp Web/API link agar aman tanpa backend tambahan.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
