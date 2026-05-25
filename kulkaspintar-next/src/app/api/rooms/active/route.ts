import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface MemberWithUser {
  user: {
    id: string;
    email: string;
  };
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const activeRoom = await prisma.sharedRoom.findFirst({
      where: { userId: session.user.id },
    });

    if (!activeRoom) {
      return NextResponse.json({ in_room: false, room_id: null, members: [] });
    }

    // Query all users in this room
    const membersLinks = await prisma.sharedRoom.findMany({
      where: { roomId: activeRoom.roomId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    const members = membersLinks.map((m: MemberWithUser) => ({
      user_id: m.user.id,
      email: m.user.email,
    }));

    return NextResponse.json({
      in_room: true,
      room_id: activeRoom.roomId,
      members,
    });
  } catch (error) {
    console.error("Get active room error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}