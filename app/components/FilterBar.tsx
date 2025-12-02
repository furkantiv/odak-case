"use client";

import { ReactNode } from "react";
import Button from "./Button";

interface FilterBarProps {
  children: ReactNode;
  onClear?: () => void;
}

export default function FilterBar({ children, onClear }: FilterBarProps) {
  return (
    <div className="bg-white rounded-lg shadow p-3 sm:p-4 mb-4">
      <div className="flex flex-wrap items-end gap-3 sm:gap-4">
        {children}
        {onClear && (
          <Button variant="secondary" size="sm" onClick={onClear} className="w-full sm:w-auto">
            Clear Filters
          </Button>
        )}
      </div>
    </div>
  );
}

interface FilterFieldProps {
  label: string;
  children: ReactNode;
}

export function FilterField({ label, children }: FilterFieldProps) {
  return (
    <div className="w-full sm:w-auto">
      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

