import React, { useState } from 'react';
import { Task } from '../types';
import { 
  CheckSquare, 
  Plus, 
  Trash2, 
  CalendarClock, 
  User, 
  CheckCircle2, 
  Hourglass,
  ListTodo
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TaskBoardProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onUpdateTask: (id: string, updatedFields: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
}

export default function TaskBoard({ tasks, onAddTask, onUpdateTask, onDeleteTask }: TaskBoardProps) {
  const [showAddNew, setShowAddNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAssignee, setNewAssignee] = useState('');
  const [newStatus, setNewStatus] = useState<'To Do' | 'In Progress' | 'Completed'>('In Progress');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAssignee.trim()) return;

    onAddTask({
      title: newTitle,
      assignee: newAssignee,
      progress: newStatus === 'Completed' ? 100 : newStatus === 'To Do' ? 0 : 40,
      status: newStatus
    });

    setNewTitle('');
    setNewAssignee('');
    setNewStatus('In Progress');
    setShowAddNew(false);
  };

  const truncateText = (text: string, count: number) => {
    return text.length > count ? text.substring(0, count) + '...' : text;
  };

  return (
    <div className="bg-white/65 dark:bg-slate-950/70 glass p-6 rounded-3xl flex flex-col h-full shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 text-sky-500 dark:text-sky-450 font-bold text-xs uppercase tracking-widest font-mono">
            <CheckSquare className="w-4 h-4 animate-pulse" />
            <span>Workflow & Tasks</span>
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mt-1 font-sans">Progres Aktivitas Tim</h2>
        </div>

        {/* Tombol Tambah */}
        <button
          onClick={() => setShowAddNew(!showAddNew)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-linear-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-750 active:scale-95 text-white rounded-xl text-xs font-bold shadow-lg shadow-sky-500/10 transition-all cursor-pointer"
        >
          {showAddNew ? 'Tutup Form' : <><Plus className="w-4 h-4" /> <span>Tambah Tugas</span></>}
        </button>
      </div>

      {/* Form Tambah Tugas Baru (Animate) */}
      <AnimatePresence>
        {showAddNew && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleSubmit}
            className="mb-6 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-gray-200 dark:border-white/10 space-y-3 overflow-hidden"
          >
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">Nama Tugas</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Misal: Optimasi render index 3D..."
                className="w-full text-xs px-3 py-2 bg-white dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-hidden focus:border-sky-550 dark:text-white"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">Penanggung Jawab</label>
                <input
                  type="text"
                  value={newAssignee}
                  onChange={(e) => setNewAssignee(e.target.value)}
                  placeholder="Nama Staff / Klien"
                  className="w-full text-xs px-3 py-2 bg-white dark:bg-slate-955 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-hidden focus:border-sky-550 dark:text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">Status Awal</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full text-xs px-3 py-2 bg-white dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-hidden focus:border-sky-500 dark:text-white"
                >
                  <option value="To Do">To Do (0%)</option>
                  <option value="In Progress">In Progress (40%)</option>
                  <option value="Completed">Completed (100%)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Simpan Tugas ke Database
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Daftar Tugas List Scroll */}
      <div className="flex-1 space-y-3 overflow-y-auto max-h-[350px] pr-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        {tasks.length === 0 ? (
          <div className="text-center py-10">
            <span className="text-sm text-slate-400 dark:text-slate-500">Tidak ada tugas aktif.</span>
          </div>
        ) : (
          tasks.map((task) => {
            // Evaluasi badge status
            const getStatusBadge = () => {
              switch(task.status) {
                case 'Completed': 
                  return {
                    label: 'Selesai', 
                    bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                    icon: CheckCircle2
                  };
                case 'In Progress': 
                  return {
                    label: 'Berjalan', 
                    bg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
                    icon: Hourglass
                  };
                default:
                  return {
                    label: 'Draft', 
                    bg: 'bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400',
                    icon: ListTodo
                  };
              }
            };
            const StatusIcon = getStatusBadge().icon;

            return (
              <div 
                key={task.id}
                className="group relative bg-slate-50/50 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-900/60 border border-gray-100 dark:border-white/10 p-4 rounded-2xl transition-all duration-300 shadow-xs hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div>
                    <h3 className="text-slate-800 dark:text-slate-200 font-bold text-sm leading-tight">
                      {truncateText(task.title, 42)}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-xs text-slate-500 dark:text-slate-400">{task.assignee}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${getStatusBadge().bg}`}>
                      <StatusIcon className="w-3 h-3" />
                      <span>{getStatusBadge().label}</span>
                    </span>
                    <button
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 bg-transparent hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer duration-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress bar controller 3D Layered Look */}
                <div className="space-y-1 mt-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                    <span className="font-mono">Penyelesaian:</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300 font-mono">{task.progress}%</span>
                  </div>
                  
                  {/* Slider Progres Interaktif */}
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={task.progress}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      const status = val === 100 ? 'Completed' : val === 0 ? 'To Do' : 'In Progress';
                      onUpdateTask(task.id, { progress: val, status });
                    }}
                    className="w-full accent-sky-500 h-1.5 rounded-full bg-gray-200 dark:bg-slate-800 cursor-pointer"
                  />

                  {/* 3D Glowing Progress Bar Display */}
                  <div className="h-2 w-full bg-slate-200/50 dark:bg-slate-800/50 rounded-full overflow-hidden relative shadow-inner">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 bg-linear-to-r ${
                        task.progress === 100 
                          ? 'from-emerald-400 to-teal-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' 
                          : 'from-sky-400 to-sky-550 shadow-[0_0_10px_rgba(56,189,248,0.3)]'
                      }`}
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Info Tips */}
      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-white/5 flex items-center gap-1.5">
        <CalendarClock className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">Tarik slider progres untuk memperbarui status tim otomatis</span>
      </div>
    </div>
  );
}
