'use client';

import { Edit, Trash2, CheckCircle, XCircle, Clock } from 'lucide-react';

interface ReminderListProps {
    reminders: any[];
    onEdit: (reminder: any) => void;
    onDelete: (id: string) => void;
}

export default function ReminderList({ reminders, onEdit, onDelete }: ReminderListProps) {
    if (reminders.length === 0) {
        return <div className="text-center py-10 text-zinc-500">No reminders created yet.</div>;
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reminders.map((reminder) => (
                <div key={reminder._id} className={`p-4 rounded-xl border ${reminder.isActive ? 'bg-white border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800' : 'bg-zinc-50 border-zinc-200 opacity-75'}`}>
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <h3 className="font-semibold text-lg">{reminder.title}</h3>
                            <p className="text-sm text-zinc-500">{reminder.phone}</p>
                        </div>
                        <div className={`px-2 py-0.5 rounded text-xs ${reminder.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                            {reminder.isActive ? 'Active' : 'Inactive'}
                        </div>
                    </div>

                    <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-blue-500" />
                            <span className="font-medium">{reminder.reminderTime}</span>
                            <span className="text-zinc-500 truncate max-w-[150px]">{reminder.message}</span>
                        </div>

                        {reminder.followUpTime ? (
                            <div className="flex items-start gap-2">
                                <Clock className="w-4 h-4 text-orange-500 mt-0.5" />
                                <div>
                                    <span className="font-medium">{reminder.followUpTime}</span>
                                    <div className="text-zinc-500 text-xs mt-0.5 truncate max-w-[150px]">
                                        Follow-up: {reminder.followUpMessage}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-xs text-zinc-400 italic pl-6">No follow-up configured</div>
                        )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-2">
                        <button
                            onClick={() => onEdit(reminder)}
                            className="p-2 hover:bg-zinc-100 rounded text-zinc-600 dark:hover:bg-zinc-800 dark:text-zinc-400"
                        >
                            <Edit className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => onDelete(reminder._id)}
                            className="p-2 hover:bg-red-50 rounded text-red-500"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
