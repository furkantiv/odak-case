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
        <div className="px-4 py-3 border-b flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          {titleAction}
        </div>
      )}
      <div className={noPadding ? "" : "p-4"}>
        {children}
      </div>
    </div>
  );
}

