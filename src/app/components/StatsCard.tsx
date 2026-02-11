interface StatsCardProps {
    label: string;
    value: number;
    color: string;
}

export default function StatsCard({ label, value, color }: StatsCardProps) {
    return (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-xl">
            <div className="text-sm text-zinc-500">{label}</div>
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
        </div>
    );
}
