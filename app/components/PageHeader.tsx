import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export default function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4 sm:mb-6">
      <div className="min-w-0 flex-1">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{title}</h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-gray-500 mt-1">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex gap-2 flex-shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

