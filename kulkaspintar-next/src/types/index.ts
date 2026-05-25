import { z } from "zod";

export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  dietaryRestrictions: z.array(z.string()),
  createdAt: z.date(),
});

export const inventoryItemSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  quantity: z.number(),
  unit: z.string(),
  category: z.string(),
  addedAt: z.date(),
  expiresAt: z.date().nullable(),
});

export const createInventoryItemSchema = z.object({
  name: z.string().min(1),
  quantity: z.number().positive().default(1),
  unit: z.string().default("pcs"),
  category: z.string().default("Others"),
  expiresAt: z.date().optional(),
});

export const updateInventoryItemSchema = z.object({
  name: z.string().optional(),
  quantity: z.number().positive().optional(),
  unit: z.string().optional(),
  category: z.string().optional(),
  expiresAt: z.date().nullable().optional(),
});

export const sharedRoomSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  userId: z.string(),
  joinedAt: z.date(),
});

export const ingredientDetectedSchema = z.object({
  name: z.string(),
  quantity: z.number(),
  unit: z.string(),
  category: z.string(),
  days_to_expiration: z.number(),
});

export const recipeSchema = z.object({
  name: z.string(),
  ingredients_used: z.array(z.string()),
  instructions: z.array(z.string()),
  prep_time: z.string(),
});

export const analyzeResponseSchema = z.object({
  ingredients: z.array(ingredientDetectedSchema),
  recipes: z.array(recipeSchema),
});

export type User = z.infer<typeof userSchema>;
export type InventoryItem = z.infer<typeof inventoryItemSchema>;
export type CreateInventoryItem = z.infer<typeof createInventoryItemSchema>;
export type UpdateInventoryItem = z.infer<typeof updateInventoryItemSchema>;
export type SharedRoom = z.infer<typeof sharedRoomSchema>;
export type IngredientDetected = z.infer<typeof ingredientDetectedSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>;
