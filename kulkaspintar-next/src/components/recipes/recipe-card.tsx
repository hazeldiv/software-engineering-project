"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export interface Recipe {
  name: string;
  ingredients_used: string[];
  instructions: string[];
  prep_time: string;
}

interface RecipeCardProps {
  recipe: Recipe;
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col gap-3 shadow-sm hover:border-teal-200/80 hover:shadow-md transition-all duration-300">
      <div className="flex items-start justify-between gap-3">
        <h4 className="text-xs font-bold text-slate-800 leading-snug">{recipe.name}</h4>
        <span className="text-[9px] px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 font-semibold rounded-full shrink-0 font-mono">
          {recipe.prep_time}
        </span>
      </div>

      <div className="flex flex-wrap gap-1 mt-1">
        {recipe.ingredients_used.map((ing, idx) => (
          <span
            key={idx}
            className="px-2 py-0.5 bg-teal-50 border border-teal-200/50 text-teal-650 rounded text-[9px] font-bold"
          >
            {ing}
          </span>
        ))}
      </div>

      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="text-left text-[10px] font-bold text-teal-650 hover:text-teal-700 flex items-center gap-1 cursor-pointer mt-1"
      >
        <span>View Cooking Instructions</span>
        {isExpanded ? (
          <ChevronUp className="w-3.5 h-3.5 transform transition-transform" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 transform transition-transform" />
        )}
      </button>

      {isExpanded && (
        <div className="mt-2 pt-2.5 border-t border-slate-200">
          <ol className="list-decimal list-inside space-y-1.5 pl-1 text-[10px] text-slate-600 space-y-2 leading-relaxed">
            {recipe.instructions.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

export type { RecipeCardProps };