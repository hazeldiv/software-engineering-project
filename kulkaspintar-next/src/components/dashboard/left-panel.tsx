"use client";

import { useSession } from "next-auth/react";
import { Modal } from "@/components/ui/modal";
import { Toggle } from "@/components/ui/toggle";
import { Card } from "@/components/ui/card";

interface LeftPanelProps {
  strictMatch: boolean;
  onStrictMatchChange: (checked: boolean) => void;
  saveTheFood: boolean;
  onSaveTheFoodChange: (checked: boolean) => void;
  onScanClick: () => void;
  onEditDiet: () => void;
  dietaryRestrictions: string[];
}

export function LeftPanel({
  strictMatch,
  onStrictMatchChange,
  saveTheFood,
  onSaveTheFoodChange,
  onScanClick,
  onEditDiet,
  dietaryRestrictions,
}: LeftPanelProps) {
  const restrictions = dietaryRestrictions || [];

  return (
    <section className="w-full lg:w-80 bg-[#FCFBF9] border-b lg:border-b-0 lg:border-r border-slate-200 p-5 overflow-y-auto flex flex-col gap-6 flex-shrink-0">
      {/* Dietary Profile Section */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-500">Dietary Profile</h3>
          <button
            onClick={onEditDiet}
            className="text-xs text-teal-650 hover:text-teal-700 hover:underline cursor-pointer"
          >
            Edit
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {restrictions.length === 0 ? (
            <span className="text-xs text-slate-400 italic">No restrictions saved.</span>
          ) : (
            restrictions.map((restriction) => (
              <span key={restriction} className="badge">
                {restriction}
              </span>
            ))
          )}
        </div>
      </div>

      {/* AI Controls& Options */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-4 shadow-sm">
        <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-500">AI Recipe Settings</h3>

        <Toggle
          id="toggle-strict-match"
          checked={strictMatch}
          onChange={onStrictMatchChange}
          label="Strict Match"
          description="Use only ingredients currently logged in your inventory."
        />

        <div className="pt-2 border-t border-slate-200">
          <Toggle
            id="toggle-save-food"
            checked={saveTheFood}
            onChange={onSaveTheFoodChange}
            label="Save the Food"
            description="Prioritize using the oldest ingredients in inventory first."
          />
        </div>
      </div>

      {/* Scan Action Button */}
      <div className="mt-auto pt-4 flex-shrink-0">
        <button
          onClick={onScanClick}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 bg-teal-600 hover:bg-teal-500 active:scale-98 text-white font-bold rounded-xl shadow-lg shadow-teal-600/10 hover:shadow-teal-600/20 transition cursor-pointer"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
          </svg>
          <span>Scan Fridge / Pantry</span>
        </button>
      </div>
    </section>
  );
}

export type { LeftPanelProps };