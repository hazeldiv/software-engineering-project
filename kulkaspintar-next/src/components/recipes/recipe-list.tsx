"use client";

import { RecipeCard } from "./recipe-card";
import type { Recipe, RecipeCardProps } from "./recipe-card";

export type { Recipe, RecipeCardProps };

interface RecipeListProps {
  recipes: Recipe[];
}

export function RecipeList({ recipes }: RecipeListProps) {
  if (recipes.length === 0) {
    return (
      <div id="recipes-empty-state" className="flex-1 border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-6 text-center text-slate-550 gap-3 min-h-[250px]">
        <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
          <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
          </svg>
        </div>
        <span className="text-xs font-semibold text-slate-700">No Recipes Suggested</span>
        <span className="text-[10px] text-slate-500 leading-normal max-w-[200px]">
          Scan your fridge/pantry or log ingredients to get instant ideas.
        </span>
      </div>
    );
  }

  return (
    <div id="recipes-container" className="space-y-4">
      {recipes.map((recipe, idx) => (
        <RecipeCard key={idx} recipe={recipe} />
      ))}
    </div>
  );
}

export type { RecipeListProps };