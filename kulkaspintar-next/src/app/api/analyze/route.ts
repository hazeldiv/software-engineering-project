import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";

interface InventoryItem {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  added_at: string;
}

interface DbInventoryItem {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  addedAt: Date;
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const strictMatch = formData.get("strict_match") === "true";
    const saveTheFood = formData.get("save_the_food") === "true";
    const imageFile = formData.get("image") as File | null;

    if (!imageFile) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    // Get user's dietary restrictions
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    const dietaryRestrictions = user
      ? JSON.parse(user.dietaryRestrictions)
      : [];

    // Get user's inventory (room-aware)
    const activeRoom = await prisma.sharedRoom.findFirst({
      where: { userId: session.user.id },
    });

    let inventoryItems: InventoryItem[] = [];
    if (activeRoom) {
      const members = await prisma.sharedRoom.findMany({
        where: { roomId: activeRoom.roomId },
        select: { userId: true },
      });
      const userIds = members.map((m: { userId: string }) => m.userId);
      const items = await prisma.inventoryItem.findMany({
        where: { userId: { in: userIds } },
      });
      inventoryItems = items.map((item: DbInventoryItem) => ({
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        added_at: item.addedAt.toISOString(),
      }));
    } else {
      const items = await prisma.inventoryItem.findMany({
        where: { userId: session.user.id },
      });
      inventoryItems = items.map((item: DbInventoryItem) => ({
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        added_at: item.addedAt.toISOString(),
      }));
    }

    // Read image file
    const imageBytes = await imageFile.arrayBuffer();
    const imageBase64 = Buffer.from(imageBytes).toString("base64");

    // Initialize Gemini
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Build prompt for ingredient detection
    const inventoryContext = inventoryItems.length > 0
      ? `Current inventory items:\n${inventoryItems.map(i => `- ${i.name} (${i.quantity} ${i.unit})`).join("\n")}`
      : "No items in inventory.";

    const restrictionsContext = dietaryRestrictions.length > 0
      ? `Dietary restrictions: ${dietaryRestrictions.join(", ")}`
      : "No dietary restrictions.";

    const matchMode = strictMatch
      ? "STRICT MODE: Only suggest recipes using ONLY ingredients from the user's inventory. Do not recommend outside ingredients!"
      : "RELAXED MODE: Can suggest recipes with some additional common ingredients.";

    const freshMode = saveTheFood
      ? "SAVE THE FOOD MODE: Prioritize recipes that use the oldest ingredients (earliest added_at dates) first!"
      : "";

    const detectionPrompt = `Analyze this fridge/pantry image and identify all visible food ingredients.

For each ingredient, provide:
- name: Common name of the ingredient
- quantity: Estimated quantity (as a number)
- unit: Unit of measurement (e.g., pcs, grams, ml, bunch)
- category: One of: Dairy/Eggs, Vegetables, Fruits, Proteins, Pantry, Others
- days_to_expiration: Estimated days until expiration (default 7 if unknown)

Return your response as a JSON array of detected ingredients. Example format:
[
  {"name": "Tomatoes", "quantity": 4, "unit": "pcs", "category": "Vegetables", "days_to_expiration": 5},
  {"name": "Milk", "quantity": 1, "unit": "liter", "category": "Dairy/Eggs", "days_to_expiration": 7}
]`;

    const recipePrompt = `Based on the user's fridge contents and inventory, generate 3 recipe suggestions.

User Context:
${inventoryContext}
${restrictionsContext}
${matchMode}
${freshMode}

For each recipe, provide:
- name: Creative recipe name
- ingredients_used: Array of ingredient names from the detected fridge items
- instructions: Array of step-by-step cooking instructions
- prep_time: Estimated preparation and cooking time (e.g., "20 mins", "1 hour")

Return as JSON array:
[
  {
    "name": "Fresh Tomato Salad",
    "ingredients_used": ["Tomatoes", "Olive Oil", "Basil"],
    "instructions": [
      "Wash and slice the tomatoes into halves.",
      "Drizzle with olive oil and season with salt.",
      "Garnish with fresh basil leaves."
    ],
    "prep_time": "10 mins"
  }
]

IMPORTANT: Generate creative, practical recipes that make good use of the detected ingredients.`;

    // Process image
    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: imageFile.type,
      },
    };

    // Detect ingredients
    const detectionResult = await model.generateContent([detectionPrompt, imagePart]);
    const detectionText = detectionResult.response.text();

    // Parse detected ingredients
    let detectedIngredients: unknown[] = [];
    try {
      const jsonMatch = detectionText.match(/\[[\s\S]*?\]/);
      if (jsonMatch) {
        detectedIngredients = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error("Failed to parse detected ingredients:", e);
    }

    // Generate recipes
    const recipeResult = await model.generateContent([recipePrompt, imagePart]);
    const recipeText = recipeResult.response.text();

    // Parse recipes
    let recipes: unknown[] = [];
    try {
      const jsonMatch = recipeText.match(/\[[\s\S]*?\]/);
      if (jsonMatch) {
        recipes = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error("Failed to parse recipes:", e);
    }

    return NextResponse.json({
      ingredients: detectedIngredients,
      recipes: recipes,
    });
  } catch (error) {
    console.error("Analyze error:", error);
    return NextResponse.json(
      { error: "An error occurred during analysis" },
      { status: 500 }
    );
  }
}