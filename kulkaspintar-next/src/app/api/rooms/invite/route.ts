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
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const activeRoom = await prisma.sharedRoom.findFirst({
      where: { userId: session.user.id },
    });

    if (!activeRoom) {
      return NextResponse.json(
        { error: "You are not in an active room. Connect to a room first to invite members." },
        { status: 400 }
      );
    }

    // Find target user by email
    const targetUser = await prisma.user.findUnique({
      where: { email },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: `User with email ${email} not found. They must register an account first.` },
        { status: 404 }
      );
    }

    // Check if user is already in this room
    const inSameRoom = await prisma.sharedRoom.findFirst({
      where: {
        userId: targetUser.id,
        roomId: activeRoom.roomId,
      },
    });

    if (inSameRoom) {
      return NextResponse.json({ message: `${email} is already in the room` });
    }

    // Remove user from any other rooms and add to this room
    await prisma.sharedRoom.deleteMany({
      where: { userId: targetUser.id },
    });

    await prisma.sharedRoom.create({
      data: {
        roomId: activeRoom.roomId,
        userId: targetUser.id,
      },
    });

    return NextResponse.json({ message: `Successfully added ${email} to room ${activeRoom.roomId}` });
  } catch (error) {
    console.error("Invite to room error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}