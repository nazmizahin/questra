
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Verify the student's login session.
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please sign in before sending a message." },
        { status: 401 }
      );
    }

    // 2. Validate the conversation ID.
    const { id } = await params;

    if (!id || id.length > 100) {
      return NextResponse.json(
        { error: "Invalid conversation ID." },
        { status: 400 }
      );
    }

    // 3. Validate the message body.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      !("body" in body) ||
      typeof body.body !== "string"
    ) {
      return NextResponse.json(
        { error: "A valid message body is required." },
        { status: 400 }
      );
    }

    const messageBody = body.body.trim();

    if (!messageBody || messageBody.length > 2000) {
      return NextResponse.json(
        { error: "Messages must contain between 1 and 2,000 characters." },
        { status: 400 }
      );
    }

    // 4. Connect to D1.
    const { env } = getCloudflareContext();
    const db = env.questra_db;
    const userId = session.user.id;
    const now = Date.now();
    const messageId = crypto.randomUUID();

    // 5. Insert only if the user is a participant and the
    // conversation, application, and quest are all active.
    const result = await db.prepare(`
      INSERT INTO messages (
        id,
        conversationId,
        senderId,
        body,
        createdAt,
        readAt
      )
      SELECT
        ?,
        conversations.id,
        ?,
        ?,
        ?,
        NULL
      FROM conversations

      INNER JOIN quests
        ON quests.id = conversations.questId

      INNER JOIN quest_applications
        ON quest_applications.id = conversations.applicationId

      WHERE conversations.id = ?
        AND (
          conversations.posterId = ?
          OR conversations.applicantId = ?
        )
        AND conversations.status = 'active'
        AND quests.status = 'in_progress'
        AND quest_applications.status = 'accepted'
    `)
      .bind(
        messageId,
        userId,
        messageBody,
        now,
        id,
        userId,
        userId
      )
      .run();

    if (result.meta.changes !== 1) {
      // Check whether the conversation exists and whether
      // the signed-in user is allowed to access it.
      const conversation = await db.prepare(`
        SELECT
          id,
          status
        FROM conversations
        WHERE id = ?
          AND (
            posterId = ?
            OR applicantId = ?
          )
      `)
        .bind(id, userId, userId)
        .first<{ id: string; status: string }>();

      if (!conversation) {
        return NextResponse.json(
          { error: "Conversation not found." },
          { status: 404 }
        );
      }

      return NextResponse.json(
        { error: "This conversation is no longer accepting messages." },
        { status: 409 }
      );
    }

    // 6. Update the conversation's activity timestamp.
    await db.prepare(`
      UPDATE conversations
      SET updatedAt = ?
      WHERE id = ?
        AND (
          posterId = ?
          OR applicantId = ?
        )
    `)
      .bind(now, id, userId, userId)
      .run();

    return NextResponse.json(
      {
        message: "Message sent successfully.",
        sentMessage: {
          id: messageId,
          conversationId: id,
          senderId: userId,
          body: messageBody,
          createdAt: now,
          readAt: null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to send message:", error);

    return NextResponse.json(
      { error: "Something went wrong while sending your message." },
      { status: 500 }
    );
  }
}