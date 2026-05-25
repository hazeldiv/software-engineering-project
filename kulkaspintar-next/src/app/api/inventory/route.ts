import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface MemberSelect {
  userId: string;
}
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is in an active room
    const activeRoom = await prisma.sharedRoom.findFirst({
      where: { userId: session.user.id },
    });

    let inventory;
    if (activeRoom) {
      // Get all users in this room
      const members = await prisma.sharedRoom.findMany({
        where: { roomId: activeRoom.roomId },
        select: { userId: true },
      });
      const userIds = members.map((m: MemberSelect) => m.userId);
      inventory = await prisma.inventoryItem.findMany({
        where: { userId: { in: userIds } },
        orderBy: { addedAt: "desc" },
      });
    } else {
      inventory = await prisma.inventoryItem.findMany({
        where: { userId: session.user.id },
        orderBy: { addedAt: "desc" },
      });
    }

    return NextResponse.json(inventory);
  } catch (error) {
    console.error("Get inventory error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, quantity, unit, category, expiresAt } = body;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // Check if we already have an item with the same name in the current room/user inventory
    const activeRoom = await prisma.sharedRoom.findFirst({
      where: { userId: session.user.id },
    });

    let existing;
    if (activeRoom) {
      const members = await prisma.sharedRoom.findMany({
        where: { roomId: activeRoom.roomId },
        select: { userId: true },
      });
      const userIds = members.map((m: MemberSelect) => m.userId);
      existing = await prisma.inventoryItem.findFirst({
        where: {
          name: { equals: name, mode: "insensitive" },
          userId: { in: userIds },
        },
      });
    } else {
      existing = await prisma.inventoryItem.findFirst({
        where: {
          name: { equals: name, mode: "insensitive" },
          userId: session.user.id,
        },
      });
    }

    if (existing) {
      // Increment quantity
      const updated = await prisma.inventoryItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + (quantity || 1) },
      });
      return NextResponse.json(updated);
    }

    // Create new item
    const newItem = await prisma.inventoryItem.create({
      data: {
        userId: session.user.id,
        name,
        quantity: quantity || 1,
        unit: unit || "pcs",
        category: category || "Others",
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    return NextResponse.json(newItem);
  } catch (error) {
    console.error("Create inventory item error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}