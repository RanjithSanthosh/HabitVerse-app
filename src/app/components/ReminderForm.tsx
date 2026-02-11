'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

interface ReminderFormProps {
    onClose: () => void;
    onSuccess: () => void;
    initialData?: any;
}

export default function ReminderForm({ onClose, onSuccess, initialData }: ReminderFormProps) {
    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        phone: initialData?.phone || '',
        reminderTime: initialData?.reminderTime || '',
        message: initialData?.message || '',
        followUpTime: initialData?.followUpTime || '',
        followUpMessage: initialData?.followUpMessage || '',
        isActive: initialData?.isActive ?? true
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const method = initialData ? 'PUT' : 'POST';
            const body = initialData ? { ...formData, _id: initialData._id } : formData;

            const res = await fetch('/api/reminders', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (!res.ok) throw new Error('Failed to save reminder');

            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-zinc-900 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl">
                <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                    <h2 className="text-xl font-bold">{initialData ? 'Edit Reminder' : 'New Reminder'}</h2>
                    <button onClick={onClose}><X className="w-5 h-5" /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {error && <div className="p-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Title</label>
                            <input
                                required
                                className="w-full p-2 border rounded bg-transparent"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Phone (10 digits)</label>
                            <input
                                required
                                className="w-full p-2 border rounded bg-transparent"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="9876543210"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Reminder Time (IST)</label>
                            <input
                                type="time"
                                required
                                className="w-full p-2 border rounded bg-transparent"
                                value={formData.reminderTime}
                                onChange={e => setFormData({ ...formData, reminderTime: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Follow-Up Time (Optional)</label>
                            <input
                                type="time"
                                className="w-full p-2 border rounded bg-transparent"
                                value={formData.followUpTime}
                                onChange={e => setFormData({ ...formData, followUpTime: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Initial Message</label>
                        <textarea
                            required
                            className="w-full p-2 border rounded bg-transparent h-20"
                            value={formData.message}
                            onChange={e => setFormData({ ...formData, message: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Follow-Up Message</label>
                        <textarea
                            className="w-full p-2 border rounded bg-transparent h-20"
                            value={formData.followUpMessage}
                            onChange={e => setFormData({ ...formData, followUpMessage: e.target.value })}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="active"
                            checked={formData.isActive}
                            onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                        />
                        <label htmlFor="active">Active</label>
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-zinc-600 hover:bg-zinc-100 rounded">Cancel</button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Reminder'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
