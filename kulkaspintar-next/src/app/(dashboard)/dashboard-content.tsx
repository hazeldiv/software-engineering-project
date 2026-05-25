"use client";

import { useState, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Header } from "@/components/dashboard/header";
import { LeftPanel } from "@/components/dashboard/left-panel";
import { InventoryTable, InventoryItem } from "@/components/dashboard/inventory-table";
import { AddItemModal } from "@/components/dashboard/add-item-modal";
import { DietModal } from "@/components/dashboard/diet-modal";
import { LoadingOverlay } from "@/components/dashboard/loading-overlay";
import { RoomModal } from "@/components/rooms/room-modal";
import { ScanModal } from "@/components/scan/scan-modal";
import { ConfirmIngredientsModal, DetectedIngredient } from "@/components/scan/confirm-ingredients-modal";
import { RecipeList, Recipe } from "@/components/recipes/recipe-list";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";

interface DashboardContentProps {
  session: {
    user: {
      id: string;
      email: string;
      dietaryRestrictions: string[];
    };
  };
}

export function DashboardContent({ session }: DashboardContentProps) {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [roomStatus, setRoomStatus] = useState<{
    in_room: boolean;
    room_id: string | null;
    members: { user_id: string; email: string }[];
  } | null>(null);
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>(
    session.user.dietaryRestrictions || []
  );
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [detectedIngredients, setDetectedIngredients] = useState<DetectedIngredient[]>([]);

  // UI State
  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showDietModal, setShowDietModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [strictMatch, setStrictMatch] = useState(false);
  const [saveTheFood, setSaveTheFood] = useState(false);

  // Fetch initial data
  const fetchInventory = useCallback(async () => {
    try {
      const response = await fetch("/api/inventory");
      if (response.ok) {
        const data = await response.json();
        setInventory(data);
      }
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
    }
  }, []);

  const fetchRoomStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/rooms/active");
      if (response.ok) {
        const data = await response.json();
        setRoomStatus(data);
      }
    } catch (error) {
      console.error("Failed to fetch room status:", error);
    }
  }, []);

  const fetchUserProfile = useCallback(async () => {
    try {
      const response = await fetch("/api/users");
      if (response.ok) {
        const data = await response.json();
        setDietaryRestrictions(data.dietary_restrictions || []);
      }
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      await Promise.all([fetchInventory(), fetchRoomStatus(), fetchUserProfile()]);
      setIsLoading(false);
    };
    fetchData();
  }, [fetchInventory, fetchRoomStatus, fetchUserProfile]);

  // AI Analysis
  const handleAnalyze = async (file: File, useStrictMatch: boolean, useSaveTheFood: boolean) => {
    setShowScanModal(false);
    setIsScanning(true);

    try {
      const formData = new FormData();
      formData.append("strict_match", String(useStrictMatch));
      formData.append("save_the_food", String(useSaveTheFood));
      formData.append("image", file);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Analysis failed");
      }

      const data = await response.json();

      toast("Fridge analysis completed!", "success");
      setRecipes(data.recipes || []);
      setDetectedIngredients(data.ingredients || []);
      setShowConfirmModal(true);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Analysis failed", "error");
    } finally {
      setIsScanning(false);
    }
  };

  // Add AI-detected ingredients to inventory
  const handleConfirmIngredients = async (ingredients: DetectedIngredient[]) => {
    let addedCount = 0;

    try {
      for (const ingredient of ingredients) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + ingredient.days_to_expiration);

        const response = await fetch("/api/inventory", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: ingredient.name,
            quantity: ingredient.quantity,
            unit: ingredient.unit,
            category: ingredient.category,
            expiresAt: expiresAt.toISOString(),
          }),
        });

        if (response.ok) {
          addedCount++;
        }
      }

      toast(`Successfully added ${addedCount} ingredients to inventory!`, "success");
      setShowConfirmModal(false);
      setDetectedIngredients([]);
      await fetchInventory();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to add ingredients", "error");
    }
  };

  const handleRefresh = async () => {
    await Promise.all([fetchInventory(), fetchRoomStatus()]);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#FAF9F5]">
        <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-teal-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header roomStatus={roomStatus || undefined} />

      <main className="flex-1 flex overflow-hidden flex-col lg:flex-row">
        {/* Left Panel */}
        <LeftPanel
          strictMatch={strictMatch}
          onStrictMatchChange={setStrictMatch}
          saveTheFood={saveTheFood}
          onSaveTheFoodChange={setSaveTheFood}
          onScanClick={() => setShowScanModal(true)}
          onEditDiet={() => setShowDietModal(true)}
          dietaryRestrictions={dietaryRestrictions}
        />

        {/* Middle Panel: Inventory */}
        <section className="flex-1 border-b lg:border-b-0 lg:border-r border-slate-200 p-6 overflow-y-auto flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Digital Inventory</h2>
              <p className="text-xs text-slate-500">Manage ingredients in your kitchen cabinet & fridge.</p>
            </div>
            <Button onClick={() => setShowAddItemModal(true)} className="flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
              </svg>
              Add Item
            </Button>
          </div>

          <InventoryTable
            items={inventory}
            onRefresh={fetchInventory}
            currentUserId={session.user.id}
          />
        </section>

        {/* Right Panel: Recipes */}
        <section className="w-full lg:w-96 bg-[#FCFBF9] p-6 overflow-y-auto flex flex-col gap-6 flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-800">AI Chef&apos;s Corner</h2>
            <p className="text-xs text-slate-500">Delicious recipes tailored to your ingredients.</p>
          </div>

          <div className="space-y-4 flex-1 flex flex-col">
            <RecipeList recipes={recipes} />
          </div>
        </section>
      </main>

      {/* Modals */}
      <AddItemModal
        isOpen={showAddItemModal}
        onClose={() => setShowAddItemModal(false)}
        onSuccess={fetchInventory}
      />

      <DietModal
        isOpen={showDietModal}
        onClose={() => setShowDietModal(false)}
        restrictions={dietaryRestrictions}
        onSave={setDietaryRestrictions}
      />

      <RoomModal
        isOpen={showRoomModal}
        onClose={() => setShowRoomModal(false)}
        activeRoom={roomStatus}
        currentUserId={session.user.id}
        onRefresh={handleRefresh}
      />

      <ScanModal
        isOpen={showScanModal}
        onClose={() => setShowScanModal(false)}
        onAnalyze={handleAnalyze}
      />

      <ConfirmIngredientsModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        ingredients={detectedIngredients}
        onConfirm={handleConfirmIngredients}
      />

      <LoadingOverlay isVisible={isScanning} />
    </div>
  );
}