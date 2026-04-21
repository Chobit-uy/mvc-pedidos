interface StatCardProps {
  label: string;
  value: number | string;
  color?: string;
  icon?: string;
  className?: string;
}

export function StatCard({ label, value, color = 'bg-white dark:bg-gray-800', icon, className = '' }: StatCardProps) {
  return (
    <div className={`${color} rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex flex-col gap-1 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          {label}
        </span>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</span>
    </div>
  );
}
