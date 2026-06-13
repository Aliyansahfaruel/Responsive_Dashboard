export interface StatItem {
  id: string;
  name: string;
  value: number;
  change: number;
  trend: 'up' | 'down';
  unit: string;
  color: string; // Tailwind color class or hex
  icon: string;  // Lucide icon name
}

export interface Activity {
  id: string;
  title: string;
  category: string;
  amount: number;
  type: 'income' | 'expense' | 'info';
  timestamp: string; // ISO string
}

export interface Task {
  id: string;
  title: string;
  assignee: string;
  progress: number;
  status: 'To Do' | 'In Progress' | 'Completed';
}

export interface ChartDataPoint {
  name: string;
  revenue: number;
  expense: number;
  users: number;
}
