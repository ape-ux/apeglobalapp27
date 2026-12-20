import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
    {
        variants: {
            variant: {
                pending: "bg-yellow-50 text-yellow-700 border border-yellow-200",
                accepted: "bg-green-50 text-green-700 border border-green-200",
                expired: "bg-red-50 text-red-700 border border-red-200",
                "in-transit": "bg-blue-50 text-blue-700 border border-blue-200",
                delivered: "bg-emerald-50 text-emerald-700 border border-emerald-200",
                "at-pickup": "bg-orange-50 text-orange-700 border border-orange-200",
                cancelled: "bg-gray-50 text-gray-700 border border-gray-200",
                draft: "bg-gray-50 text-gray-600 border border-gray-200",
                // Additional semantic variants
                success: "bg-green-50 text-green-700 border border-green-200",
                error: "bg-red-50 text-red-700 border border-red-200",
                warning: "bg-yellow-50 text-yellow-700 border border-yellow-200",
                info: "bg-blue-50 text-blue-700 border border-blue-200",
            },
        },
        defaultVariants: {
            variant: "pending",
        },
    }
);

export interface StatusBadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
    children: React.ReactNode;
}

export default function StatusBadge({ className, variant, children, ...props }: StatusBadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant }), className)} {...props}>
            {children}
        </div>
    );
}
