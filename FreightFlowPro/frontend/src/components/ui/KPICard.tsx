import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface KPICardProps {
    title: string;
    value: string | number;
    change: number;
    changeType: 'up' | 'down';
    icon: LucideIcon;
    iconColor: string;
}

export default function KPICard({
    title,
    value,
    change,
    changeType,
    icon: Icon,
    iconColor
}: KPICardProps) {
    const isPositive = changeType === 'up';

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-card-hover transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
                    <div className="mt-2 flex items-center gap-1">
                        <span className={cn(
                            "text-sm font-medium",
                            isPositive ? "text-green-600" : "text-red-600"
                        )}>
                            {isPositive ? '↑' : '↓'} {Math.abs(change)}%
                        </span>
                        <span className="text-sm text-gray-500">vs last month</span>
                    </div>
                </div>
                <div className={cn(
                    "p-3 rounded-lg",
                    iconColor
                )}>
                    <Icon className="h-6 w-6" />
                </div>
            </div>
        </div>
    );
}
