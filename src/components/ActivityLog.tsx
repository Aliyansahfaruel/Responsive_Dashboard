import React, { useState } from 'react';
import { Activity } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2, 
  DollarSign, 
  Tag,
  BadgeAlert,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ActivityLogProps {
  activities: Activity[];
  onAddActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;
  onDeleteActivity: (id: string) => void;
}

export default function ActivityLog({ activities, onAddActivity, onDeleteActivity }: ActivityLogProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('income');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!title.trim() || !category.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;

    onAddActivity({
      title,
      category,
      amount: parsedAmount,
      type
    });

    setTitle('');
    setCategory('');
    setAmount('');
    setType('income');
    setShowForm(false);
  };

  // Format ke Rupiah
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Format Tanggal Relatif / Sederhana
  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' - ' + d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="bg-white/65 dark:bg-slate-950/70 glass p-6 rounded-3xl flex flex-col h-full shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-500 dark:text-emerald-400 font-bold text-xs uppercase tracking-widest font-mono">
            <DollarSign className="w-4 h-4 animate-bounce" />
            <span>Aliran Keuangan & Log</span>
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mt-1 font-sans">Aktivitas Transaksi Terbaru</h2>
        </div>

        {/* Tombol memicu Form */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 active:scale-95 text-white py-1.5 px-3 rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/10 transition-all cursor-pointer"
        >
          {showForm ? 'Batal' : <><Plus className="w-4 h-4" /> <span>Input Kas</span></>}
        </button>
      </div>

      {/* Form pop-out penambahan Transaksi */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleSubmit}
            className="mb-6 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-gray-200 dark:border-white/10 space-y-3 overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-3">
              {/* Type toggle */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">Jenis Kas</label>
                <div className="flex rounded-lg overflow-hidden bg-white dark:bg-slate-950 border border-gray-200 dark:border-white/10 p-1">
                  <button
                    type="button"
                    onClick={() => setType('income')}
                    className={`flex-1 text-center py-1 rounded text-xs font-bold cursor-pointer transition-colors ${
                      type === 'income' 
                        ? 'bg-emerald-500 text-white shadow-sm' 
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    Masuk
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('expense')}
                    className={`flex-1 text-center py-1 rounded text-xs font-bold cursor-pointer transition-colors ${
                      type === 'expense' 
                        ? 'bg-rose-500 text-white shadow-sm' 
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    Keluar
                  </button>
                </div>
              </div>

              {/* Jumlah Uang */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">Jumlah (Rp)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Contoh: 1500000"
                  className="w-full text-xs px-3 py-2 bg-white dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-hidden focus:border-sky-500 dark:text-white"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Judul Deskripsi */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">Keterangan</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Misal: Penjualan Software Pro..."
                  className="w-full text-xs px-3 py-2 bg-white dark:bg-slate-955 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-hidden focus:border-sky-500 dark:text-white"
                  required
                />
              </div>

              {/* Kategori */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">Kategori Tag</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Misal: Subscription, Hosting"
                  className="w-full text-xs px-3 py-2 bg-white dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-hidden focus:border-sky-500 dark:text-white"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Simpan Pencatatan Uang Masuk/Keluar
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* List item scroll */}
      <div className="flex-1 space-y-3 overflow-y-auto max-h-[350px] pr-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        {activities.length === 0 ? (
          <div className="text-center py-10">
            <span className="text-sm text-slate-400 dark:text-slate-500">Belum ada aktivitas tercatat.</span>
          </div>
        ) : (
          activities.map((act) => {
            const isIncome = act.type === 'income';
            return (
              <div
                key={act.id}
                className="group relative flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-900/60 border border-gray-100 dark:border-white/10 rounded-2xl transition-all duration-300 gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Icon Indicator 3D look-alike sphere */}
                  <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center shadow-inner relative overflow-hidden ${
                    isIncome 
                      ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-500' 
                      : 'bg-rose-500/10 border border-rose-500/20 text-rose-500'
                  }`}>
                    {isIncome ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                  </div>

                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-850 dark:text-slate-200 truncate leading-none mb-1">
                      {act.title}
                    </p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                        {formatTime(act.timestamp)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-gray-100 dark:bg-slate-800 border border-gray-200/50 dark:border-white/5 text-[9px] text-slate-500 dark:text-slate-400 font-medium tracking-wide">
                        <Tag className="w-2.5 h-2.5" />
                        <span>{act.category}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`font-mono text-xs font-black text-right shrink-0 ${
                    isIncome ? 'text-emerald-500 dark:neon-glow' : 'text-rose-500'
                  }`}>
                    {isIncome ? '+' : '-'} {formatRupiah(act.amount)}
                  </span>

                  <button
                    onClick={() => onDeleteActivity(act.id)}
                    className="p-1 text-slate-400 hover:text-rose-500 bg-transparent hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer duration-300 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info total transkas */}
      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-white/5 flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500">
        <BadgeAlert className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="font-mono">Pencatatan kas dijamin aman dan terenkripsi menggunakan Firebase Cloud Rules.</span>
      </div>

    </div>
  );
}
