"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Input } from "@/components/ui/input";

export interface DetectedIngredient {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  days_to_expiration: number;
}

interface ConfirmIngredientsModalProps {
  isOpen: boolean;
  onClose: () => void;
  ingredients: DetectedIngredient[];
  onConfirm: (ingredients: DetectedIngredient[]) => Promise<void>;
}

const CATEGORIES = [
  { value: "Dairy/Eggs", label: "Dairy/Eggs" },
  { value: "Vegetables", label: "Vegetables" },
  { value: "Fruits", label: "Fruits" },
  { value: "Proteins", label: "Meat/Proteins" },
  { value: "Pantry", label: "Pantry" },
  { value: "Others", label: "Others" },
];

export function ConfirmIngredientsModal({ isOpen, onClose, ingredients, onConfirm }: ConfirmIngredientsModalProps) {
  const [checked, setChecked] = useState<Set<number>>(new Set(ingredients.map((_, i) => i)));
  const [editedIngredients, setEditedIngredients] = useState<DetectedIngredient[]>(ingredients);
  const [isLoading, setIsLoading] = useState(false);

  const toggleCheck = (index: number) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const updateIngredient = (index: number, field: keyof DetectedIngredient, value: string | number) => {
    setEditedIngredients((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleConfirm = async () => {
    const itemsToSave = ingredients
      .map((ing, i) => editedIngredients[i])
      .filter((_, i) => checked.has(i));

    if (itemsToSave.length === 0) {
      toast("No ingredients checked to add.", "info");
      return;
    }

    setIsLoading(true);
    try {
      await onConfirm(itemsToSave);
      onClose();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to add ingredients", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <div className="flex flex-col max-h-[85vh] space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Verify Discovered Ingredients</h3>
          <p className="text-xs text-slate-500 mb-2.5">
            Edit or check the ingredients identified by the AI model before logging them.
          </p>
          <div className="bg-rose-55/40 border border-rose-200/60 text-rose-800 text-[10px] p-2.5 rounded-xl flex items-center gap-2">
            <svg className="w-4 h-4 text-rose-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
            </svg>
            <span><strong>AI Notice:</strong> Detections are predictions and may not be 100% accurate. Please review and adjust quantities, units, and shelf life before saving.</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="pb-2">Log?</th>
                <th className="pb-2">Ingredient</th>
                <th className="pb-2 w-20">Qty</th>
                <th className="pb-2 w-24">Unit</th>
                <th className="pb-2">Category</th>
                <th className="pb-2 w-20">Exp Days</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {editedIngredients.map((ingredient, index) => (
                <tr key={index} className="py-3 text-xs text-slate-700">
                  <td className="py-2.5">
                    <input
                      type="checkbox"
                      checked={checked.has(index)}
                      onChange={() => toggleCheck(index)}
                      className="rounded border-slate-300 text-teal-650 focus:ring-teal-500/20"
                    />
                  </td>
                  <td className="py-2.5">
                    <input
                      type="text"
                      value={ingredient.name}
                      onChange={(e) => updateIngredient(index, "name", e.target.value)}
                      className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 w-full"
                    />
                  </td>
                  <td className="py-2.5 pr-2">
                    <input
                      type="number"
                      step="any"
                      value={ingredient.quantity}
                      onChange={(e) => updateIngredient(index, "quantity", parseFloat(e.target.value) || 1)}
                      className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 w-full font-mono"
                    />
                  </td>
                  <td className="py-2.5 pr-2">
                    <input
                      type="text"
                      value={ingredient.unit}
                      onChange={(e) => updateIngredient(index, "unit", e.target.value)}
                      className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 w-full"
                    />
                  </td>
                  <td className="py-2.5 pr-2">
                    <select
                      value={ingredient.category}
                      onChange={(e) => updateIngredient(index, "category", e.target.value)}
                      className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 w-full"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 pr-1">
                    <input
                      type="number"
                      min="1"
                      value={ingredient.days_to_expiration}
                      onChange={(e) => updateIngredient(index, "days_to_expiration", parseInt(e.target.value) || 7)}
                      className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 w-full font-mono"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-2 pt-3 border-t border-slate-200">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Discard All
          </Button>
          <Button onClick={handleConfirm} isLoading={isLoading} className="flex-1">
            Add Checked to Inventory
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export type { ConfirmIngredientsModalProps };