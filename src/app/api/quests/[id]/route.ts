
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
