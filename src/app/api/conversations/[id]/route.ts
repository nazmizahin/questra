
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

type ConversationDetails = {
  id: string;
  questId: string;
  questTitle: string;
  posterId: string;
  applicantId: string;
  otherParticipantId: string;
  otherParticipantName: string;
  status: "active" | "cancelled" | "completed";
  questStatus: string;
  applicationStatus: string;
};

type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: number;
  readAt: number | null;
};

export async function GET(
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
        { error: "Please sign in to view this conversation." },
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

    // 3. Connect to D1.
    const { env } = getCloudflareContext();
    const db = env.questra_db;
    const userId = session.user.id;

    // 4. Retrieve the conversation only if this user is a participant.
    const conversation = await db.prepare(`
      SELECT
        conversations.id,
        conversations.questId,
        quests.title AS questTitle,
        conversations.posterId,
        conversations.applicantId,

        CASE
          WHEN conversations.posterId = ?
            THEN conversations.applicantId
          ELSE conversations.posterId
        END AS otherParticipantId,

        CASE
          WHEN conversations.posterId = ?
            THEN applicant.name
          ELSE poster.name
        END AS otherParticipantName,

        conversations.status,
        quests.status AS questStatus,
        quest_applications.status AS applicationStatus

      FROM conversations

      INNER JOIN quests
        ON quests.id = conversations.questId

      INNER JOIN quest_applications
        ON quest_applications.id = conversations.applicationId

      INNER JOIN "user" AS poster
        ON poster.id = conversations.posterId

      INNER JOIN "user" AS applicant
        ON applicant.id = conversations.applicantId

      WHERE conversations.id = ?
        AND (
          conversations.posterId = ?
          OR conversations.applicantId = ?
        )
    `)
      .bind(userId, userId, id, userId, userId)
      .first<ConversationDetails>();

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found." },
        { status: 404 }
      );
    }

    // 5. Mark incoming messages as read.
    await db.prepare(`
      UPDATE messages
      SET readAt = ?
      WHERE conversationId = ?
        AND senderId != ?
        AND readAt IS NULL
    `)
      .bind(Date.now(), id, userId)
      .run();

    // 6. Retrieve the latest 100 messages in chronological order.
    const messagesResult = await db.prepare(`
      SELECT
        id,
        conversationId,
        senderId,
        body,
        createdAt,
        readAt
      FROM (
        SELECT
          id,
          conversationId,
          senderId,
          body,
          createdAt,
          readAt
        FROM messages
        WHERE conversationId = ?
        ORDER BY createdAt DESC, id DESC
        LIMIT 100
      )
      ORDER BY createdAt ASC, id ASC
    `)
      .bind(id)
      .all<Message>();

    // 7. Determine whether this conversation can receive messages.
    const canSend =
      conversation.status === "active" &&
      conversation.questStatus === "in_progress" &&
      conversation.applicationStatus === "accepted";

    return NextResponse.json(
      {
        conversation,
        messages: messagesResult.results,
        canSend,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to retrieve conversation:", error);

    return NextResponse.json(
      { error: "Something went wrong while retrieving this conversation." },
      { status: 500 }
    );
  }
}