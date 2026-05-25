"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

interface DietModalProps {
  isOpen: boolean;
  onClose: () => void;
  restrictions: string[];
  onSave: (restrictions: string[]) => void;
}

const DIETARY_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "Halal",
  "Gluten-Free",
  "Peanut-Allergy",
];

export function DietModal({ isOpen, onClose, restrictions, onSave }: DietModalProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(restrictions));

  const toggleRestriction = (restriction: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(restriction)) {
        next.delete(restriction);
      } else {
        next.add(restriction);
      }
      return next;
    });
  };

  const handleSave = async () => {
    try {
      const response = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dietary_restrictions: Array.from(selected) }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update profile");
      }

      toast("Dietary profile updated!", "success");
      onSave(Array.from(selected));
      onClose();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to update profile", "error");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Dietary & Health Profile</h3>
          <p className="text-xs text-slate-500">Add dietary guidelines to customize recipes.</p>
        </div>

        <div className="space-y-2">
          {DIETARY_OPTIONS.map((option) => (
            <label
              key={option}
              className="flex items-center gap-3 p-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl transition cursor-pointer text-xs text-slate-700"
            >
              <input
                type="checkbox"
                checked={selected.has(option)}
                onChange={() => toggleRestriction(option)}
                className="rounded border-slate-300 text-teal-650 focus:ring-teal-500/20"
              />
              <span>{option}</span>
            </label>
          ))}
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSave} className="flex-1">
            Save Profile
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export type { DietModalProps };