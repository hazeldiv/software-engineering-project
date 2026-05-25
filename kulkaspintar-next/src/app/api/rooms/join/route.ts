import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { room_id } = body;

    if (!room_id) {
      return NextResponse.json({ error: "Room ID is required" }, { status: 400 });
    }

    // Check if already joined this room
    const existing = await prisma.sharedRoom.findFirst({
      where: {
        userId: session.user.id,
        roomId: room_id,
      },
    });

    if (existing) {
      return NextResponse.json(existing);
    }

    // Remove user from any other rooms first
    await prisma.sharedRoom.deleteMany({
      where: { userId: session.user.id },
    });

    // Create new room link
    const newRoomLink = await prisma.sharedRoom.create({
      data: {
        roomId: room_id,
        userId: session.user.id,
      },
    });

    return NextResponse.json(newRoomLink);
  } catch (error) {
    console.error("Join room error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}