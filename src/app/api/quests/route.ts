
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // 1. Verify the user's login session
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "You must be logged in to post a SideQuest." },
        { status: 401 }
      );
    }

    // 2. Read and validate the submitted data
    const body: unknown = await request.json();

if (!body || typeof body !== "object" || Array.isArray(body)) {
  return NextResponse.json(
    { error: "Invalid request data." },
    { status: 400 }
  );
}

const data = body as Record<string, unknown>;

    const title =
      typeof data.title === "string" ? data.title.trim() : "";
    const description =
      typeof data.description === "string"
        ? data.description.trim()
        : "";
    const category =
      typeof data.category === "string" ? data.category.trim() : "";
    const location =
      typeof data.location === "string" ? data.location.trim() : "";
    const time =
      typeof data.time === "string" ? data.time.trim() : "";
    const payment = Number(data.payment);

    if (
      !title ||
      !description ||
      !category ||
      !location ||
      !time ||
      !Number.isFinite(payment) ||
      payment < 0
    ) {
      return NextResponse.json(
        { error: "Please provide valid details for every field." },
        { status: 400 }
      );
    }

    if (
      title.length > 100 ||
      description.length > 2000 ||
      category.length > 50 ||
      location.length > 150 ||
      time.length > 100
    ) {
      return NextResponse.json(
        { error: "One or more fields exceed the allowed length." },
        { status: 400 }
      );
    }

    // 3. Connect to the local Cloudflare D1 database
    const { env } = getCloudflareContext();
    const db = env.questra_db;

    // 4. Create the new SideQuest
    const questId = crypto.randomUUID();
    const now = Date.now();

    await db
      .prepare(
        `INSERT INTO quests (
          id,
          userId,
          title,
          description,
          category,
          payment,
          location,
          status,
          time,
          createdAt,
          updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?)`
      )
      .bind(
        questId,
        session.user.id,
        title,
        description,
        category,
        payment,
        location,
        time,
        now,
        now
      )
      .run();

    // 5. Return the created SideQuest
    return NextResponse.json(
      {
        message: "SideQuest posted successfully!",
        quest: {
          id: questId,
          title,
          description,
          category,
          payment,
          location,
          status: "open",
          time,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create SideQuest:", error);

    return NextResponse.json(
      { error: "Something went wrong while posting your SideQuest." },
      { status: 500 }
    );
  }
}