import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";

type Quest = {
  id: string;
  title: string;
  description: string;
  category: string;
  payment: number;
  location: string;
  status: string;
  time: string;
  createdAt: number;
  posterName: string;
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Get the quest ID from the URL
    const { id } = await params;

    if (!id || id.length > 100) {
      return NextResponse.json(
        { error: "Invalid SideQuest ID." },
        { status: 400 }
      );
    }

    // 2. Connect to the D1 database
    const { env } = getCloudflareContext();
    const db = env.questra_db;

    // 3. Retrieve the quest and its poster's name
    const quest = await db
      .prepare(`
        SELECT
          quests.id,
          quests.title,
          quests.description,
          quests.category,
          quests.payment,
          quests.location,
          quests.status,
          quests.time,
          quests.createdAt,
          "user".name AS posterName
        FROM quests
        INNER JOIN "user"
          ON quests.userId = "user".id
        WHERE quests.id = ?
      `)
      .bind(id)
      .first<Quest>();

    // 4. Handle a quest that does not exist
    if (!quest) {
      return NextResponse.json(
        { error: "SideQuest not found." },
        { status: 404 }
      );
    }

    // 5. Return the quest details
    return NextResponse.json({ quest }, { status: 200 });
  } catch (error) {
    console.error("Failed to retrieve SideQuest:", error);

    return NextResponse.json(
      { error: "Something went wrong while retrieving the SideQuest." },
      { status: 500 }
    );
  }
}


export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Verify the student is signed in.
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please sign in before deleting this SideQuest." },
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

    // 4. Only the original poster can cancel an open quest.
    const result = await db
      .prepare(`
        UPDATE quests
        SET status = 'cancelled',
            updatedAt = ?
        WHERE id = ?
          AND userId = ?
          AND status = 'open'
      `)
      .bind(Date.now(), id, session.user.id)
      .run();

    if (result.meta.changes !== 1) {
      // Determine why the update was unsuccessful.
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
          { error: "You are not allowed to delete this SideQuest." },
          { status: 403 }
        );
      }

      return NextResponse.json(
        {
          error:
            "Only open SideQuests can be deleted. This SideQuest may already be claimed or cancelled.",
        },
        { status: 409 }
      );
    }

    // 5. Return success.
    return NextResponse.json(
      { message: "Your SideQuest has been deleted successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to delete SideQuest:", error);

    return NextResponse.json(
      { error: "Something went wrong while deleting this SideQuest." },
      { status: 500 }
    );
  }
}


export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Verify the student is signed in.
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

    // 4. Only the original poster can complete an in-progress quest.
    const result = await db
      .prepare(`
        UPDATE quests
        SET status = 'completed',
            updatedAt = ?
        WHERE id = ?
          AND userId = ?
          AND status = 'in_progress'
      `)
      .bind(Date.now(), id, session.user.id)
      .run();

    if (result.meta.changes !== 1) {
      // Determine why the update was unsuccessful.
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
            "Only in-progress SideQuests can be marked as completed.",
        },
        { status: 409 }
      );
    }

    // 5. Return success.
    return NextResponse.json(
      { message: "SideQuest marked as completed successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to complete SideQuest:", error);

    return NextResponse.json(
      { error: "Something went wrong while completing the SideQuest." },
      { status: 500 }
    );
  }
}