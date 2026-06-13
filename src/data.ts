import { StatItem, Activity, Task, ChartDataPoint } from './types';

export const INITIAL_STATS: StatItem[] = [
  {
    id: 'stat_revenue',
    name: 'Total Pendapatan',
    value: 84230000,
    change: 12.5,
    trend: 'up',
    unit: 'IDR',
    color: 'indigo',
    icon: 'TrendingUp',
  },
  {
    id: 'stat_expense',
    name: 'Biaya Operasional',
    value: 31450000,
    change: -4.8,
    trend: 'down',
    unit: 'IDR',
    color: 'rose',
    icon: 'DollarSign',
  },
  {
    id: 'stat_users',
    name: 'Pengguna Aktif',
    value: 1420,
    change: 8.3,
    trend: 'up',
    unit: 'Orang',
    color: 'cyan',
    icon: 'Users',
  },
  {
    id: 'stat_conversion',
    name: 'Sesi Konversi',
    value: 14.2,
    change: 2.1,
    trend: 'up',
    unit: '%',
    color: 'amber',
    icon: 'Percent',
  },
];

export const INITIAL_ACTIVITIES: Activity[] = [
  {
    id: 'act-1',
    title: 'Investasi Cloud Infrastructure',
    category: 'Server & Hosting',
    amount: 14200000,
    type: 'expense',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
  },
  {
    id: 'act-2',
    title: 'Pembayaran Lisensi Layanan API',
    category: 'SaaS Tool',
    amount: 2450000,
    type: 'expense',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
  },
  {
    id: 'act-3',
    title: 'Pendapatan Proyek Landing Page',
    category: 'Desain & Development',
    amount: 18500000,
    type: 'income',
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
  },
  {
    id: 'act-4',
    title: 'Pembelian Desain Aset 3D',
    category: 'Aset Illustrator',
    amount: 950000,
    type: 'expense',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
  },
  {
    id: 'act-5',
    title: 'Klien Baru Berlangganan Paket Pro',
    category: 'Subscription',
    amount: 3200000,
    type: 'income',
    timestamp: new Date(Date.now() - 3600000 * 36).toISOString(), // 1.5 days ago
  },
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Memoles render UI 3D Dashboard',
    assignee: 'Farul Saputra',
    progress: 90,
    status: 'In Progress',
  },
  {
    id: 'task-2',
    title: 'Optimasi performa query database',
    assignee: 'Budi Santoso',
    progress: 100,
    status: 'Completed',
  },
  {
    id: 'task-3',
    title: 'Menambahkan transisi siang/malam (Day/Night)',
    assignee: 'Farul Saputra',
    progress: 100,
    status: 'Completed',
  },
  {
    id: 'task-4',
    title: 'Integrasi Firebase Firestore',
    assignee: 'Andi Wijaya',
    progress: 40,
    status: 'In Progress',
  },
  {
    id: 'task-5',
    title: 'Mobile responsiveness audit & bugfix',
    assignee: 'Siti Aminah',
    progress: 15,
    status: 'To Do',
  },
];

export const CHART_DATA: ChartDataPoint[] = [
  { name: 'Sen', revenue: 12000000, expense: 4000000, users: 400 },
  { name: 'Sel', revenue: 15000000, expense: 5000000, users: 610 },
  { name: 'Rab', revenue: 18500000, expense: 4500000, users: 850 },
  { name: 'Kam', revenue: 14000000, expense: 8000000, users: 990 },
  { name: 'Jum', revenue: 22000000, expense: 6200000, users: 1210 },
  { name: 'Sab', revenue: 29000000, expense: 7000000, users: 1380 },
  { name: 'Min', revenue: 32400000, expense: 5500000, users: 1420 },
];
