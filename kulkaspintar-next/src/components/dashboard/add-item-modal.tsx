"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CATEGORIES = [
  { value: "Dairy/Eggs", label: "Dairy/Eggs" },
  { value: "Vegetables", label: "Vegetables" },
  { value: "Fruits", label: "Fruits" },
  { value: "Proteins", label: "Meat/Proteins" },
  { value: "Pantry", label: "Pantry" },
  { value: "Others", label: "Others" },
];

export function AddItemModal({ isOpen, onClose, onSuccess }: AddItemModalProps) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("pcs");
  const [category, setCategory] = useState("Others");
  const [expDays, setExpDays] = useState("7");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast("Please enter an ingredient name", "error");
      return;
    }

    setIsLoading(true);

    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + parseInt(expDays) || 7);

      const response = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          quantity: parseFloat(quantity) || 1,
          unit: unit.trim() || "pcs",
          category,
          expiresAt: expiresAt.toISOString(),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to add item");
      }

      toast("Ingredient added!", "success");
      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to add item", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setName("");
    setQuantity("1");
    setUnit("pcs");
    setCategory("Others");
    setExpDays("7");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Ingredient"
      description="Log a new ingredient manually to your digital database."
    >
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <Input
          id="add-name"
          label="Ingredient Name"
          placeholder="e.g. Tomatoes, Cheddar Cheese"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            id="add-qty"
            label="Quantity"
            type="number"
            step="any"
            min="0.01"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
          <Input
            id="add-unit"
            label="Unit"
            placeholder="pcs, grams, ml"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
        </div>
        <Select
          id="add-cat"
          label="Category"
          options={CATEGORIES}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <Input
          id="add-exp-days"
          label="Expiration Days"
          type="number"
          min="1"
          value={expDays}
          onChange={(e) => setExpDays(e.target.value)}
        />
        <div className="flex gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} className="flex-1">
            Add Item
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export type { AddItemModalProps };