import React, { useState } from 'react';
import { 
  AreaChart, 
  Area, 
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { ChartDataPoint } from '../types';
import { AreaChart as AreaIcon, BarChart3 as BarIcon, Calendar, ArrowUpRight } from 'lucide-react';

interface MetricChartProps {
  data: ChartDataPoint[];
  isDarkMode: boolean;
}

export default function MetricChart({ data, isDarkMode }: MetricChartProps) {
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');

  // Format ke Rupiah
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 dark:bg-slate-900/95 border border-gray-100 dark:border-white/10 p-4 rounded-2xl shadow-xl backdrop-blur-xl font-sans">
          <p className="text-xs font-bold font-mono text-slate-400 dark:text-slate-500 mb-2">Hari: {label}</p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <span className="text-xs text-slate-600 dark:text-slate-300">Pendapatan:</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">{formatRupiah(payload[0].value)}</span>
            </div>
            {payload[1] && (
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-xs text-slate-600 dark:text-slate-300">Biaya:</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">{formatRupiah(payload[1].value)}</span>
              </div>
            )}
            {payload[2] && (
              <div className="flex items-center gap-2 border-t border-gray-100 dark:border-white/5 pt-1.5 mt-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                <span className="text-xs text-slate-600 dark:text-slate-300">Pengguna:</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">{payload[2].value} User</span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white/65 dark:bg-slate-950/70 glass p-6 rounded-3xl flex flex-col h-full shadow-2xl">
      
      {/* Header Grafik */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-sky-500 dark:text-sky-450 font-bold text-xs uppercase tracking-widest font-mono">
            <Calendar className="w-4 h-4" />
            <span>Laporan Arus Keuangan</span>
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mt-1">Estimasi Mingguan</h2>
        </div>

        {/* Selektor Tipe Grafik */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl max-w-fit border border-gray-200/50 dark:border-white/5">
          <button
            onClick={() => setChartType('area')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              chartType === 'area'
                ? 'bg-white dark:bg-slate-950 text-sky-600 dark:text-sky-400 shadow-sm border border-sky-500/10'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <AreaIcon className="w-3.5 h-3.5" />
            <span>Area Glow</span>
          </button>
          
          <button
            onClick={() => setChartType('bar')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              chartType === 'bar'
                ? 'bg-white dark:bg-slate-955 text-sky-600 dark:text-sky-400 shadow-sm border border-sky-500/10'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarIcon className="w-3.5 h-3.5" />
            <span>Bar 3D Style</span>
          </button>
        </div>
      </div>

      {/* Area Visual Chart */}
      <div className="flex-1 min-h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'area' ? (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} 
                vertical={false}
              />
              <XAxis 
                dataKey="name" 
                stroke={isDarkMode ? '#64748b' : '#94a3b8'} 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                fontFamily="monospace"
              />
              <YAxis 
                stroke={isDarkMode ? '#64748b' : '#94a3b8'} 
                fontSize={10}
                tickLine={false}
                axisLine={false}
                fontFamily="monospace"
                tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="top" 
                height={36} 
                iconType="circle"
                wrapperStyle={{ fontSize: 12, fontFamily: 'sans-serif' }}
              />
              <Area 
                name="Pendapatan (IDR)"
                type="monotone" 
                dataKey="revenue" 
                stroke="#38bdf8" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
              <Area 
                name="Biaya Operasional (IDR)"
                type="monotone" 
                dataKey="expense" 
                stroke="#f43f5e" 
                strokeWidth={2} 
                fillOpacity={1} 
                fill="url(#colorExpense)" 
                strokeDasharray="4 4"
              />
            </AreaChart>
          ) : (
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} 
                vertical={false}
              />
              <XAxis 
                dataKey="name" 
                stroke={isDarkMode ? '#64748b' : '#94a3b8'} 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                fontFamily="monospace"
              />
              <YAxis 
                stroke={isDarkMode ? '#64748b' : '#94a3b8'} 
                fontSize={10}
                tickLine={false}
                axisLine={false}
                fontFamily="monospace"
                tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="top" 
                height={36} 
                iconType="rect"
                wrapperStyle={{ fontSize: 12, fontFamily: 'sans-serif' }}
              />
              <Bar 
                name="Pendapatan"
                dataKey="revenue" 
                fill="#38bdf8" 
                radius={[6, 6, 0, 0]} 
                maxBarSize={30} 
              />
              <Bar 
                name="Biaya"
                dataKey="expense" 
                fill="#f43f5e" 
                radius={[6, 6, 0, 0]} 
                maxBarSize={30} 
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Info Ringkasan Pendapatan Tertinggi */}
      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 text-xs">
            <ArrowUpRight className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono font-bold">Puncak Pendapatan</p>
            <p className="text-xs font-bold text-slate-705 dark:text-slate-300 font-mono">Rp 32,400,000 (Hari Minggu)</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-mono px-2 py-1 rounded bg-sky-500/15 dark:bg-sky-400/10 text-sky-600 dark:text-sky-400 font-semibold uppercase">
            Tren Positif
          </span>
        </div>
      </div>

    </div>
  );
}
