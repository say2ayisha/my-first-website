import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  addAdminReplyToThread,
  deleteChatThread,
  updateThreadStatus,
} from "@/lib/chatStore";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const text = String(body.message || "").trim();
  if (!text) {
    return NextResponse.json({ error: "Reply message cannot be empty." }, { status: 400 });
  }

  const updated = await addAdminReplyToThread(id, text);
  if (!updated) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }

  return NextResponse.json({ thread: updated });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const updated = await updateThreadStatus(id, body.status, body.unreadByAdmin);
  if (!updated) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }

  return NextResponse.json({ thread: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteChatThread(id);
  if (!deleted) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
