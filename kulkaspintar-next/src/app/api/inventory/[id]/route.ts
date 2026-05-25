import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const dbItem = await prisma.inventoryItem.findUnique({
      where: { id },
    });

    if (!dbItem) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Check permissions (owner or in same room)
    if (dbItem.userId !== session.user.id) {
      const activeRoom = await prisma.sharedRoom.findFirst({
        where: { userId: session.user.id },
      });

      if (!activeRoom) {
        return NextResponse.json({ error: "Not authorized to edit this item" }, { status: 403 });
      }

      const isInSameRoom = await prisma.sharedRoom.findFirst({
        where: {
          roomId: activeRoom.roomId,
          userId: dbItem.userId,
        },
      });

      if (!isInSameRoom) {
        return NextResponse.json({ error: "Not authorized to edit this item" }, { status: 403 });
      }
    }

    const updated = await prisma.inventoryItem.update({
      where: { id },
      data: {
        ...body,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : body.expiresAt === null ? null : undefined,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update inventory item error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const dbItem = await prisma.inventoryItem.findUnique({
      where: { id },
    });

    if (!dbItem) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Check permissions (owner or in same room)
    if (dbItem.userId !== session.user.id) {
      const activeRoom = await prisma.sharedRoom.findFirst({
        where: { userId: session.user.id },
      });

      if (!activeRoom) {
        return NextResponse.json({ error: "Not authorized to delete this item" }, { status: 403 });
      }

      const isInSameRoom = await prisma.sharedRoom.findFirst({
        where: {
          roomId: activeRoom.roomId,
          userId: dbItem.userId,
        },
      });

      if (!isInSameRoom) {
        return NextResponse.json({ error: "Not authorized to delete this item" }, { status: 403 });
      }
    }

    await prisma.inventoryItem.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Item deleted successfully" });
  } catch (error) {
    console.error("Delete inventory item error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}