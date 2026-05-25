import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: user.id,
      email: user.email,
      dietary_restrictions: JSON.parse(user.dietaryRestrictions),
      created_at: user.createdAt,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { dietary_restrictions } = body;

    if (!Array.isArray(dietary_restrictions)) {
      return NextResponse.json({ error: "dietary_restrictions must be an array" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        dietaryRestrictions: JSON.stringify(dietary_restrictions),
      },
    });

    return NextResponse.json({
      id: user.id,
      email: user.email,
      dietary_restrictions: JSON.parse(user.dietaryRestrictions),
      created_at: user.createdAt,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}