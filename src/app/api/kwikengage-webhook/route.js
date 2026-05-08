import { NextResponse } from "next/server";
import { addMessage, getAllMessages } from '../../lib/kwikengageStore';

// POST WEBHOOK - Receive incoming messages
export async function POST(request) {
  try {
    const body = await request.json();

    console.log("========== WEBHOOK RECEIVED ==========");
    console.log(JSON.stringify(body, null, 2));

    // Store incoming message using the store
    const newMessage = addMessage({
      messageId: body.messageId || Date.now(),
      sender_name: body.sender_name || "Unknown",
      from: body.from || "Unknown",
      text: body.text || "",
      timestamp: body.timestamp || new Date().toISOString(),
      outgoing: false,
      content_type: body.content_type || "text",
      media_url: body.media_url || null,
    });

    console.log("========== MESSAGE STORED ==========");
    console.log(JSON.stringify(newMessage, null, 2));

    return NextResponse.json({
      success: true,
      message: newMessage,
    });

  } catch (error) {
    console.error("WEBHOOK ERROR:", error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}

// GET ALL MESSAGES
export async function GET() {
  return NextResponse.json({
    success: true,
    messages: getAllMessages(),
  });
}