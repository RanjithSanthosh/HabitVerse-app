'use client';

import { useEffect, useState } from 'react';
import ReminderList from './components/ReminderList';
import ReminderForm from './components/ReminderForm';
import StatsCard from './components/StatsCard';
import { Plus, RefreshCcw } from 'lucide-react';

export default function Dashboard() {
  const [reminders, setReminders] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalReminders: 0,
    sentCount: 0,
    repliedCount: 0,
    followUpSentCount: 0,
    followUpCancelledCount: 0
  });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [remRes, statsRes] = await Promise.all([
        fetch('/api/reminders'),
        fetch('/api/dashboard/stats')
      ]);

      const remData = await remRes.json();
      const statsData = await statsRes.json();

      setReminders(Array.isArray(remData) ? remData : []);
      if (statsData) setStats(statsData);
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Auto refresh every minute
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this reminder?')) return;
    await fetch(`/api/reminders?id=${id}`, { method: 'DELETE' });
    fetchData();
  };

  const handleEdit = (reminder: any) => {
    setEditingReminder(reminder);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setEditingReminder(null);
    setIsFormOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              HabitVerse
            </h1>
            <p className="text-zinc-500">Automated WhatsApp Reminder System</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchData}
              className="p-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <RefreshCcw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
            >
              <Plus className="w-5 h-5" />
              Create Reminder
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatsCard label="Active Reminders" value={stats.totalReminders} color="text-zinc-900 dark:text-white" />
          <StatsCard label="Sent Today" value={stats.sentCount} color="text-blue-500" />
          <StatsCard label="Replies Received" value={stats.repliedCount} color="text-green-500" />
          <StatsCard label="Follow-ups Sent" value={stats.followUpSentCount} color="text-orange-500" />
          <StatsCard label="Follow-ups Cancelled" value={stats.followUpCancelledCount} color="text-purple-500" />
        </div>

        {/* Reminders List */}
        <div>
          <h2 className="text-xl font-bold mb-4">Your Reminders</h2>
          <ReminderList
            reminders={reminders}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </div>

      </div>

      {isFormOpen && (
        <ReminderForm
          onClose={() => setIsFormOpen(false)}
          onSuccess={fetchData}
          initialData={editingReminder}
        />
      )}
    </div>
  );
}
