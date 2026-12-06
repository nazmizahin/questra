
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Verify that the student is signed in.
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please sign in before completing this SideQuest." },
        { status: 401 }
      );
    }

    // 2. Validate the quest ID.
    const { id } = await params;

    if (!id || id.length > 100) {
      return NextResponse.json(
        { error: "Invalid SideQuest ID." },
        { status: 400 }
      );
    }

    // 3. Connect to D1.
    const { env } = getCloudflareContext();
    const db = env.questra_db;
    const now = Date.now();
    const notificationId = crypto.randomUUID();

    // 4. Complete the SideQuest and notify its accepted applicant.
    
const results = await db.batch([
  // 1. Complete the SideQuest.
  db.prepare(`
    UPDATE quests
    SET status = 'completed',
        updatedAt = ?
    WHERE id = ?
      AND userId = ?
      AND status = 'in_progress'
  `).bind(now, id, session.user.id),

  // 2. Mark the associated conversation as completed.
  db.prepare(`
    UPDATE conversations
    SET status = 'completed',
        updatedAt = ?
    WHERE questId = ?
      AND posterId = ?
      AND status = 'active'
      AND EXISTS (
        SELECT 1
        FROM quest_applications
        WHERE quest_applications.id = conversations.applicationId
          AND quest_applications.questId = ?
          AND quest_applications.status = 'accepted'
      )
      AND EXISTS (
        SELECT 1
        FROM quests
        WHERE quests.id = conversations.questId
          AND quests.status = 'completed'
          AND quests.updatedAt = ?
      )
  `).bind(now, id, session.user.id, id, now),

  // 3. Notify the accepted applicant.
  db.prepare(`
    INSERT INTO notifications (
      id,
      userId,
      actorId,
      questId,
      type,
      title,
      message,
      isRead,
      createdAt
    )
    SELECT
      ?,
      quest_applications.userId,
      quests.userId,
      quests.id,
      'job_completed',
      'SideQuest completed!',
      'Your SideQuest "' || quests.title || '" has been marked as completed.',
      0,
      ?
    FROM quests
    INNER JOIN quest_applications
      ON quest_applications.questId = quests.id
    WHERE quests.id = ?
      AND quests.userId = ?
      AND quests.status = 'completed'
      AND quests.updatedAt = ?
      AND quest_applications.status = 'accepted'
  `).bind(
    notificationId,
    now,
    id,
    session.user.id,
    now
  ),
]);


    // 5. Handle unsuccessful updates.
    if (results[0].meta.changes !== 1) {
      const quest = await db
        .prepare(`
          SELECT userId, status
          FROM quests
          WHERE id = ?
        `)
        .bind(id)
        .first<{ userId: string; status: string }>();

      if (!quest) {
        return NextResponse.json(
          { error: "SideQuest not found." },
          { status: 404 }
        );
      }

      if (quest.userId !== session.user.id) {
        return NextResponse.json(
          { error: "Only the original poster can complete this SideQuest." },
          { status: 403 }
        );
      }

      return NextResponse.json(
        {
          error:
            "Only SideQuests that are currently in progress can be completed.",
        },
        { status: 409 }
      );
    }

    // 6. Return success.
    return NextResponse.json(
      { message: "SideQuest marked as completed successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to complete SideQuest:", error);

    return NextResponse.json(
      { error: "Something went wrong while completing this SideQuest." },
      { status: 500 }
    );
  }
}