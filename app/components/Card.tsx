import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  title?: string;
  titleAction?: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export default function Card({ children, title, titleAction, className = "", noPadding = false }: CardProps) {
  return (
    <div className={`bg-white rounded-lg shadow ${className}`}>
      {title && (
        <div className="px-3 sm:px-4 py-2 sm:py-3 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0">
          <h3 className="text-base sm:text-lg font-medium text-gray-900">{title}</h3>
          {titleAction && <div className="w-full sm:w-auto">{titleAction}</div>}
        </div>
      )}
      <div className={noPadding ? "" : "p-3 sm:p-4"}>
        {children}
      </div>
    </div>
  );
}

