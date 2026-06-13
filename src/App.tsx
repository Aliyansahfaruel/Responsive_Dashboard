import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  setDoc, 
  doc, 
  deleteDoc, 
  updateDoc 
} from 'firebase/firestore';
import { 
  db, 
  isFirebaseActive, 
  handleFirestoreError, 
  OperationType 
} from './firebase';

import { StatItem, Activity, Task, ChartDataPoint } from './types';
import { 
  INITIAL_STATS, 
  INITIAL_ACTIVITIES, 
  INITIAL_TASKS,
  CHART_DATA
} from './data';

import Sidebar from './components/Sidebar';
import Card3D from './components/Card3D';
import MetricChart from './components/MetricChart';
import TaskBoard from './components/TaskBoard';
import ActivityLog from './components/ActivityLog';

import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'finance' | 'tasks'>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  // States data utama dashboard
  const [stats, setStats] = useState<StatItem[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [chartDataState, setChartDataState] = useState<ChartDataPoint[]>(CHART_DATA);

  // Simpan preferensi tema
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'dark'); // let's persist
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // SINKRONISASI DATA (Firebase vs LocalStorage)
  useEffect(() => {
    if (isFirebaseActive && db) {
      console.log("Memulai sinkronisasi real-time dengan Firebase Firestore...");
      
      // 1. Sinkronisasi Stats
      const unsubStats = onSnapshot(collection(db, 'stats'), (snapshot) => {
        if (snapshot.empty) {
          // Jika kosong di firebase, unggah seed data awal
          INITIAL_STATS.forEach(async (item) => {
            try {
              await setDoc(doc(db, 'stats', item.id), item);
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `stats/${item.id}`);
            }
          });
        } else {
          const statsList: StatItem[] = [];
          snapshot.forEach((doc) => {
            statsList.push(doc.data() as StatItem);
          });
          // Urutkan biar tidak acak-acakan
          const order = ['stat_revenue', 'stat_expense', 'stat_users', 'stat_conversion'];
          statsList.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
          setStats(statsList);
        }
      }, (err) => {
        handleFirestoreError(err, OperationType.LIST, 'stats');
      });

      // 2. Sinkronisasi Activities
      const unsubActivities = onSnapshot(collection(db, 'activities'), (snapshot) => {
        if (snapshot.empty) {
          INITIAL_ACTIVITIES.forEach(async (item) => {
            try {
              await setDoc(doc(db, 'activities', item.id), item);
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `activities/${item.id}`);
            }
          });
        } else {
          const actsList: Activity[] = [];
          snapshot.forEach((doc) => {
            actsList.push(doc.data() as Activity);
          });
          // Urutkan dari yang terbaru
          actsList.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          setActivities(actsList);
        }
      }, (err) => {
        handleFirestoreError(err, OperationType.LIST, 'activities');
      });

      // 3. Sinkronisasi Tasks
      const unsubTasks = onSnapshot(collection(db, 'tasks'), (snapshot) => {
        if (snapshot.empty) {
          INITIAL_TASKS.forEach(async (item) => {
            try {
              await setDoc(doc(db, 'tasks', item.id), item);
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `tasks/${item.id}`);
            }
          });
        } else {
          const tasksList: Task[] = [];
          snapshot.forEach((doc) => {
            tasksList.push(doc.data() as Task);
          });
          setTasks(tasksList);
        }
      }, (err) => {
        handleFirestoreError(err, OperationType.LIST, 'tasks');
      });

      return () => {
        unsubStats();
        unsubActivities();
        unsubTasks();
      };

    } else {
      // MODE LOCAL STORAGE FALLBACK
      console.log("Firebase belum siap/tidak aktif. Memuat data dari cadangan LocalStorage...");
      const localStats = localStorage.getItem('axis_stats');
      const localActivities = localStorage.getItem('axis_activities');
      const localTasks = localStorage.getItem('axis_tasks');

      if (localStats) {
        setStats(JSON.parse(localStats));
      } else {
        setStats(INITIAL_STATS);
        localStorage.setItem('axis_stats', JSON.stringify(INITIAL_STATS));
      }

      if (localActivities) {
        setActivities(JSON.parse(localActivities));
      } else {
        setActivities(INITIAL_ACTIVITIES);
        localStorage.setItem('axis_activities', JSON.stringify(INITIAL_ACTIVITIES));
      }

      if (localTasks) {
        setTasks(JSON.parse(localTasks));
      } else {
        setTasks(INITIAL_TASKS);
        localStorage.setItem('axis_tasks', JSON.stringify(INITIAL_TASKS));
      }
    }
  }, []);

  // Update ChartData secara dinamis apabila pendapatan & pengeluaran berubah
  useEffect(() => {
    if (activities.length > 0) {
      // Hitung ulang pembagian hari atau modifikasi nilai chart kustom
      const updatedChart = [...CHART_DATA];
      // Cari total income & expense di list aktivitas saat ini dan distribusikan
      let totalIncome = 0;
      let totalExpense = 0;
      activities.forEach(a => {
        if (a.type === 'income') totalIncome += a.amount;
        if (a.type === 'expense') totalExpense += a.amount;
      });

      // Modifikasi sedikit visual hari terakhir di grafik agar merefleksikan perubahan masukan pengguna
      if (updatedChart.length > 0) {
        const lastIndex = updatedChart.length - 1;
        updatedChart[lastIndex] = {
          ...updatedChart[lastIndex],
          revenue: Math.max(30000000, totalIncome * 0.4), // bobot proporsional simulasi visual
          expense: Math.max(5000000, totalExpense * 0.3),
        };
        setChartDataState(updatedChart);
      }
    }
  }, [activities]);

  // FUNGSI AKSI: TAMBAH PENULISAN KAS (Activity)
  const handleAddActivity = async (newAct: Omit<Activity, 'id' | 'timestamp'>) => {
    const actId = 'act-' + Math.random().toString(36).substring(2, 9);
    const addedItem: Activity = {
      ...newAct,
      id: actId,
      timestamp: new Date().toISOString()
    };

    // Recalculate stats berdasarkan income / expense
    const calculatedStats = stats.map(st => {
      if (newAct.type === 'income' && st.id === 'stat_revenue') {
        const newVal = st.value + newAct.amount;
        return { ...st, value: newVal, change: st.change + 0.1 };
      }
      if (newAct.type === 'expense' && st.id === 'stat_expense') {
        const newVal = st.value + newAct.amount;
        return { ...st, value: newVal, change: st.change + 0.05 };
      }
      if (newAct.type === 'income' && st.id === 'stat_conversion') {
        // naikkan konversi sedikit saat ada income baru
        return { ...st, value: Math.min(100, parseFloat((st.value + 0.2).toFixed(1))) };
      }
      return st;
    });

    if (isFirebaseActive && db) {
      try {
        await setDoc(doc(db, 'activities', actId), addedItem);
        // update stats ke firestore juga secara paralel
        for (const s of calculatedStats) {
          await setDoc(doc(db, 'stats', s.id), s);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `activities/${actId}`);
      }
    } else {
      const updatedActs = [addedItem, ...activities];
      setActivities(updatedActs);
      setStats(calculatedStats);
      localStorage.setItem('axis_activities', JSON.stringify(updatedActs));
      localStorage.setItem('axis_stats', JSON.stringify(calculatedStats));
    }
  };

  // FUNGSI AKSI: HAPUS KAS (Activity)
  const handleDeleteActivity = async (id: string) => {
    const target = activities.find(a => a.id === id);
    if (!target) return;

    const calculatedStats = stats.map(st => {
      if (target.type === 'income' && st.id === 'stat_revenue') {
        return { ...st, value: Math.max(0, st.value - target.amount) };
      }
      if (target.type === 'expense' && st.id === 'stat_expense') {
        return { ...st, value: Math.max(0, st.value - target.amount) };
      }
      return st;
    });

    if (isFirebaseActive && db) {
      try {
        await deleteDoc(doc(db, 'activities', id));
        for (const s of calculatedStats) {
          await setDoc(doc(db, 'stats', s.id), s);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `activities/${id}`);
      }
    } else {
      const updated = activities.filter(a => a.id !== id);
      setActivities(updated);
      setStats(calculatedStats);
      localStorage.setItem('axis_activities', JSON.stringify(updated));
      localStorage.setItem('axis_stats', JSON.stringify(calculatedStats));
    }
  };

  // FUNGSI AKSI: TAMBAH TUGAS (Task)
  const handleAddTask = async (newTask: Omit<Task, 'id'>) => {
    const taskId = 'task-' + Math.random().toString(36).substring(2, 9);
    const addedTask: Task = {
      ...newTask,
      id: taskId
    };

    // Update stats orang aktif bertugas
    const calculatedStats = stats.map(st => {
      if (st.id === 'stat_users') {
        return { ...st, value: st.value + 1 };
      }
      return st;
    });

    if (isFirebaseActive && db) {
      try {
        await setDoc(doc(db, 'tasks', taskId), addedTask);
        for (const s of calculatedStats) {
          await setDoc(doc(db, 'stats', s.id), s);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `tasks/${taskId}`);
      }
    } else {
      const updated = [...tasks, addedTask];
      setTasks(updated);
      setStats(calculatedStats);
      localStorage.setItem('axis_tasks', JSON.stringify(updated));
      localStorage.setItem('axis_stats', JSON.stringify(calculatedStats));
    }
  };

  // FUNGSI AKSI: UPDATE TUGAS (Task)
  const handleUpdateTask = async (id: string, updatedFields: Partial<Task>) => {
    let currentTask = tasks.find(t => t.id === id);
    if (!currentTask) return;

    const merged = { ...currentTask, ...updatedFields };

    if (isFirebaseActive && db) {
      try {
        await updateDoc(doc(db, 'tasks', id), updatedFields);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `tasks/${id}`);
      }
    } else {
      const updated = tasks.map(t => t.id === id ? merged : t);
      setTasks(updated);
      localStorage.setItem('axis_tasks', JSON.stringify(updated));
    }
  };

  // FUNGSI AKSI: HAPUS TUGAS (Task)
  const handleDeleteTask = async (id: string) => {
    if (isFirebaseActive && db) {
      try {
        await deleteDoc(doc(db, 'tasks', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `tasks/${id}`);
      }
    } else {
      const updated = tasks.filter(t => t.id !== id);
      setTasks(updated);
      localStorage.setItem('axis_tasks', JSON.stringify(updated));
    }
  };

  // FUNGSI PEMULIHAN / RESET DATABASE KE DEFAULT SEED DATA
  const handleResetData = async () => {
    if (window.confirm("Apakah Anda yakin ingin menyetel ulang database ke pengaturan bawaan awal?")) {
      if (isFirebaseActive && db) {
        // Hapus & Tulis ulang
        stats.forEach(async (s) => await deleteDoc(doc(db, 'stats', s.id)));
        activities.forEach(async (a) => await deleteDoc(doc(db, 'activities', a.id)));
        tasks.forEach(async (t) => await deleteDoc(doc(db, 'tasks', t.id)));
        
        INITIAL_STATS.forEach(async (s) => await setDoc(doc(db, 'stats', s.id), s));
        INITIAL_ACTIVITIES.forEach(async (a) => await setDoc(doc(db, 'activities', a.id), a));
        INITIAL_TASKS.forEach(async (t) => await setDoc(doc(db, 'tasks', t.id), t));
      } else {
        setStats(INITIAL_STATS);
        setActivities(INITIAL_ACTIVITIES);
        setTasks(INITIAL_TASKS);
        localStorage.setItem('axis_stats', JSON.stringify(INITIAL_STATS));
        localStorage.setItem('axis_activities', JSON.stringify(INITIAL_ACTIVITIES));
        localStorage.setItem('axis_tasks', JSON.stringify(INITIAL_TASKS));
      }
    }
  };

  // Helper render ikon dinamis dari name string
  const renderIcon = (name: string, colorClass: string) => {
    const IconComponent = (Icons as any)[name] || Icons.HelpCircle;
    return <IconComponent className={`w-5 h-5 ${colorClass}`} />;
  };

  // Format Angka ke Rupiah Layanan Ringkas
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-500 overflow-x-hidden font-sans">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        isDarkMode={isDarkMode} 
        setIsDarkMode={setIsDarkMode}
        isFirebaseActive={isFirebaseActive}
        isOpenMobile={isOpenMobile}
        setIsOpenMobile={setIsOpenMobile}
        userEmail="farulsaputra235@gmail.com"
      />

      {/* Konten Utama Container */}
      <main className="flex-1 flex flex-col min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Top Header Utilities */}
        <header className="flex items-center justify-between gap-4 pb-4 border-b border-gray-200/50 dark:border-white/5">
          <div className="flex items-center gap-3">
            {/* Tombol hamburger untuk mobile */}
            <button
              onClick={() => setIsOpenMobile(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-all cursor-pointer"
            >
              <Icons.Menu className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-850 dark:text-white uppercase">
                {currentTab === 'dashboard' && 'Dashboard Overview'}
                {currentTab === 'finance' && 'Statistik Arus Keuangan'}
                {currentTab === 'tasks' && 'Papan Tugas Kolaborasi'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Reset Button */}
            <button
              onClick={handleResetData}
              className="p-2 bg-indigo-50/50 hover:bg-indigo-100/50 dark:bg-white/5 dark:hover:bg-white/10 border border-indigo-100 dark:border-white/10 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 cursor-pointer transition-all active:scale-95"
              title="Reset Database"
            >
              <Icons.RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Set Ulang</span>
            </button>
            
            {/* Mode status badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-gray-200 dark:border-white/10 bg-white/40 dark:bg-transparent text-[11px] font-mono">
              <span className={`w-2 h-2 rounded-full ${isFirebaseActive ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
              <span>{isFirebaseActive ? 'Firebase Active' : 'Offline Engine'}</span>
            </div>
          </div>
        </header>

        {/* ================= VIEW: TAB 1: OVERVIEW ================= */}
        {currentTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* 1. Barisan 3D Layered Cards Stats (4 kolom) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              {stats.map((stat) => {
                const isRevenue = stat.id === 'stat_revenue';
                const isExpense = stat.id === 'stat_expense';
                
                // Evaluasi warna neon kustom untuk glow color 3D
                const getGlowColor = () => {
                  switch(stat.color) {
                    case 'indigo': return 'rgba(99, 102, 241, 0.25)';
                    case 'rose': return 'rgba(244, 63, 94, 0.25)';
                    case 'cyan': return 'rgba(6, 182, 212, 0.25)';
                    case 'amber': return 'rgba(245, 158, 11, 0.25)';
                    default: return 'rgba(129, 140, 248, 0.2)';
                  }
                };

                return (
                  <div key={stat.id} className="h-44">
                    <Card3D 
                      id={stat.id}
                      glowColor={getGlowColor()}
                      className="bg-white dark:three-d-card border border-gray-100 dark:border-sky-500/20"
                    >
                      {/* Grid design inside the card */}
                      <div className="p-6 h-full flex flex-col justify-between relative">
                        {/* Sudut dekoratif bercorak 3D */}
                        <div className="absolute top-0 right-0 w-16 h-16 bg-linear-to-bl from-sky-500/10 to-transparent rounded-tr-3xl pointer-events-none animate-pulse" />
                        
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-400 tracking-widest font-mono">
                              {stat.name}
                            </span>
                            <div className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white dark:neon-glow font-mono leading-none">
                              {isRevenue || isExpense ? formatRupiah(stat.value) : stat.value}
                              <span className="text-xs font-semibold text-slate-400 dark:text-sky-305 ml-1 font-sans">{stat.unit}</span>
                            </div>
                          </div>
                          
                          {/* Sphere Background Icon */}
                          <div className="p-3 rounded-2xl bg-sky-500/10 dark:bg-sky-500/10 border border-sky-500/15 flex items-center justify-center shadow-inner">
                            {renderIcon(stat.icon, "text-sky-500 dark:text-sky-400")}
                          </div>
                        </div>

                        {/* Persentase kenaikan & trend bar */}
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-white/5">
                          <div className="flex items-center gap-1">
                            {stat.trend === 'up' ? (
                              <Icons.TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : (
                              <Icons.TrendingDown className="w-4 h-4 text-rose-500 shrink-0" />
                            )}
                            <span className={`text-xs font-black font-mono ${
                              stat.trend === 'up' ? 'text-emerald-400' : 'text-rose-450'
                            }`}>
                              {stat.change > 0 ? `+${stat.change}` : stat.change}%
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">vs bln lalu</span>
                          </div>
                          
                          {/* Mini decorative 3D cylinder indicator */}
                          <div className="w-12 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                            <div 
                              className={`h-full rounded-full bg-linear-to-r ${
                                stat.trend === 'up' ? 'from-emerald-400 to-emerald-500 shadow-[0_0_8px_#10b981]' : 'from-rose-400 to-rose-500 shadow-[0_0_8px_#f43f5e]'
                              }`} 
                              style={{ width: `${Math.min(100, Math.abs(stat.change) * 5)}%` }} 
                            />
                          </div>
                        </div>

                      </div>
                    </Card3D>
                  </div>
                );
              })}
            </div>

            {/* 2. Ringkasan Grafik & Status Cepat */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Grafik Recharts Utama */}
              <div className="xl:col-span-2 h-[410px]">
                <MetricChart data={chartDataState} isDarkMode={isDarkMode} />
              </div>

              {/* 3D Dashboard Widget: Statistik Lingkaran Tim */}
              <div className="h-[410px]">
                <Card3D 
                  glowColor="rgba(56, 189, 248, 0.2)"
                  className="bg-white dark:three-d-card border border-gray-100 dark:border-sky-500/20"
                >
                  <div className="p-6 h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-sky-500 dark:text-sky-400 font-mono tracking-widest uppercase">
                        <Icons.Trophy className="w-4 h-4 animate-bounce" />
                        <span>Tim Akumulasi</span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-800 dark:text-white mt-1">Efisiensi Kerja Axis3D</h3>
                    </div>

                    {/* Ring Bola 3D Rendered Cylinder Ring menggunakan CSS */}
                    <div className="flex items-center justify-center my-6 py-4">
                      <div className="relative w-36 h-36 rounded-full border-12 border-slate-100 dark:border-slate-800 flex items-center justify-center">
                        {/* Progress ring ganda */}
                        <div className="absolute inset-0 rounded-full border-12 border-linear-to-tr from-sky-500 to-cyan-400 border-r-transparent border-b-transparent animate-spin-slow rotate-45" />
                        <div className="flex flex-col items-center">
                          <span className="text-3xl font-black font-mono text-slate-850 dark:text-white dark:neon-glow leading-none">88%</span>
                          <span className="text-[10px] text-sky-450 dark:text-sky-400 font-bold uppercase mt-1">OPTIMAL</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-gray-100 dark:border-white/5">
                        <span className="text-slate-550 dark:text-slate-400">Tugas Rampung</span>
                        <span className="font-bold text-emerald-500 font-mono">
                          {tasks.filter(t => t.status === 'Completed').length} dari {tasks.length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-gray-100 dark:border-white/5">
                        <span className="text-slate-550 dark:text-slate-400">Rata-rata Progres</span>
                        <span className="font-bold text-sky-555 dark:text-sky-400 font-mono">
                          {tasks.length > 0 ? Math.round(tasks.reduce((acc, t) => acc + t.progress, 0) / tasks.length) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                </Card3D>
              </div>

            </div>

            {/* Split Grid: Tugas Tim & Daftar Transaksi Terkini */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <TaskBoard 
                tasks={tasks}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
              />
              <ActivityLog 
                activities={activities}
                onAddActivity={handleAddActivity}
                onDeleteActivity={handleDeleteActivity}
              />
            </div>

          </div>
        )}

        {/* ================= VIEW: TAB 2: FINANCE ================= */}
        {currentTab === 'finance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2">
                <ActivityLog 
                  activities={activities}
                  onAddActivity={handleAddActivity}
                  onDeleteActivity={handleDeleteActivity}
                />
              </div>
              <div className="space-y-6">
                {/* Visual Ringkasan Pengeluaran */}
                <Card3D glowColor="rgba(244, 63, 94, 0.25)" className="bg-white dark:three-d-card border border-gray-100 dark:border-sky-500/20">
                  <div className="p-6 space-y-4">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <Icons.AlertTriangle className="text-rose-500 w-5 h-5 animate-pulse" />
                      <span>Rasio Biaya Operasional</span>
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Pengeluaran terbesar dalam 7 hari terakhir bersumber dari kategori **Infrastruktur Server & Hosting**. Terus lakukan pemantauan harian.
                    </p>
                    <div className="pt-2">
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span>Pemberian Server</span>
                        <span className="font-mono">Rp 14,200,000</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-rose-500 rounded-full" style={{ width: '65%' }} />
                      </div>
                    </div>
                  </div>
                </Card3D>
                {/* Visual Dompet Digital Simulasi */}
                <Card3D glowColor="rgba(6, 182, 212, 0.2)" className="bg-white dark:bg-slate-900">
                  <div className="p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between h-48 bg-linear-to-tr from-slate-950 to-slate-900 border border-white/10">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                    
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">SALDO KHUSUS</p>
                        <h4 className="text-white text-lg font-black font-mono mt-1">Axis3D SafeVault</h4>
                      </div>
                      <Icons.Cpu className="w-8 h-8 text-cyan-400 animate-pulse" />
                    </div>

                    <div>
                      <p className="text-[9px] text-slate-500 font-mono">NOMOR BRANKAS SECURE</p>
                      <p className="text-sm text-cyan-200 font-mono tracking-wider font-semibold">•••• •••• •••• 1012</p>
                    </div>

                    <div className="flex justify-between items-end border-t border-white/5 pt-3 mt-3">
                      <div>
                        <p className="text-[9px] text-slate-500 font-mono">NILAI DEPOSIT</p>
                        <p className="text-sm font-bold text-white font-mono">Rp 52,780,000</p>
                      </div>
                      <span className="text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                        MUTUAL SYNC
                      </span>
                    </div>
                  </div>
                </Card3D>
              </div>
            </div>
          </div>
        )}

        {/* ================= VIEW: TAB 3: TASKS ================= */}
        {currentTab === 'tasks' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2">
                <TaskBoard 
                  tasks={tasks}
                  onAddTask={handleAddTask}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                />
              </div>
              <div className="space-y-6">
                {/* 3D Task Ringkasan */}
                <Card3D glowColor="rgba(245, 158, 11, 0.25)" className="bg-white dark:three-d-card border border-gray-100 dark:border-sky-500/20">
                  <div className="p-6 space-y-4">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <Icons.Rocket className="text-amber-500 w-5 h-5 animate-bounce" />
                      <span>Peluncuran Versi Pro</span>
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Selesaikan tugas bertanda **In Progress** untuk mendorong estimasi rilis tepat waktu. Progres keseluruhan rilis saat ini adalah **72%**.
                    </p>
                    <div className="space-y-3 pt-2 text-xs">
                      <div className="flex items-center justify-between font-medium">
                        <span className="text-slate-500">Total Anggota Terlibat</span>
                        <span className="font-bold text-slate-800 dark:text-white font-mono">5 Kolaborator</span>
                      </div>
                      <div className="flex items-center justify-between font-medium">
                        <span className="text-slate-500">Estimasi Sprint</span>
                        <span className="font-bold text-amber-500 font-mono">Sisa 3 Hari</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: '72%' }} />
                      </div>
                    </div>
                  </div>
                </Card3D>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
