"use client";

import { useState, useCallback } from "react";
import { toast } from "@/components/ui/toast";
import { calculateExpirationStatus } from "@/lib/utils";

export interface InventoryItem {
  id: string;
  userId: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  addedAt: string;
  expiresAt: string | null;
}

interface InventoryTableProps {
  items: InventoryItem[];
  onRefresh: () => void;
  currentUserId?: string;
}

export function InventoryTable({ items, onRefresh, currentUserId }: InventoryTableProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleQuantityChange = useCallback(async (item: InventoryItem, delta: number) => {
    const newQty = item.quantity + delta;
    setLoadingId(item.id);

    try {
      if (newQty <= 0) {
        await handleDelete(item.id);
        return;
      }

      const response = await fetch(`/api/inventory/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQty }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update quantity");
      }

      onRefresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to update quantity", "error");
    } finally {
      setLoadingId(null);
    }
  }, [onRefresh]);

  const handleDelete = useCallback(async (id: string) => {
    setLoadingId(id);

    try {
      const response = await fetch(`/api/inventory/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete item");
      }

      toast("Item deleted from inventory", "info");
      onRefresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to delete item", "error");
    } finally {
      setLoadingId(null);
    }
  }, [onRefresh]);

  if (items.length === 0) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden flex-1 flex flex-col min-h-[300px] shadow-sm">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-slate-500 text-xs">
            <p>Your inventory is empty.</p>
            <p className="mt-1">Add items manually or upload a picture.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden flex-1 flex flex-col min-h-[300px] shadow-sm">
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 tracking-wider bg-slate-50/50">
              <th className="py-3.5 px-4">Ingredient</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4 text-center">Qty</th>
              <th className="py-3.5 px-4">Expiration Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {items.map((item) => {
              const exp = calculateExpirationStatus(
                new Date(item.addedAt),
                item.expiresAt ? new Date(item.expiresAt) : null
              );

              const isLoading = loadingId === item.id;
              const isOwnItem = item.userId === currentUserId;

              return (
                <tr key={item.id} className="border-b border-slate-200 hover:bg-slate-50 text-xs transition duration-200 text-slate-700">
                  <td className="py-4 px-4 font-bold text-slate-800">{item.name}</td>
                  <td className="py-4 px-4 text-slate-550">{item.category}</td>
                  <td className="py-4 px-4 text-center font-semibold text-slate-700">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleQuantityChange(item, -1)}
                        disabled={isLoading}
                        className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-bold transition flex items-center justify-center cursor-pointer disabled:opacity-50"
                      >
                        -
                      </button>
                      <span className="w-8 inline-block text-center font-mono">
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item, 1)}
                        disabled={isLoading}
                        className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-bold transition flex items-center justify-center cursor-pointer disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        exp.label === "Expired" ? "badge-danger" :
                        exp.label === "Use Soon" ? "badge-warning" : "badge-success"
                      }`}>
                        {exp.label}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">{exp.daysText}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={isLoading}
                      className="text-rose-650 hover:text-rose-800 font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export type { InventoryTableProps };