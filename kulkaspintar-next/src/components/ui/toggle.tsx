"use client";

import { cn } from "@/lib/utils";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  id?: string;
}

export function Toggle({ checked, onChange, label, description, id }: ToggleProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      {(label || description) && (
        <div className="flex-1">
          {label && (
            <label htmlFor={id} className="text-xs font-bold text-slate-700 block">
              {label}
            </label>
          )}
          {description && (
            <span className="text-[10px] text-slate-500 leading-tight block mt-0.5">
              {description}
            </span>
          )}
        </div>
      )}
      <label className="relative inline-flex items-center cursor-pointer mt-1">
        <input
          type="checkbox"
          id={id}
          className="sr-only peer"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:bg-[#FAF9F5] peer-checked:bg-teal-600" />
      </label>
    </div>
  );
}

export type { ToggleProps };