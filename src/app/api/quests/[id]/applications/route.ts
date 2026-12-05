
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";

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
        { error: "Please sign in before taking this job." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!id || id.length > 100) {
      return NextResponse.json(
        { error: "Invalid SideQuest ID." },
        { status: 400 }
      );
    }

    // 2. Read and validate applicant information.
    const body: {
        fullName?: unknown;
        matricNumber?: unknown;
        phoneNumber?: unknown;
        message?: unknown;
        termsAccepted?: unknown;
    } = await request.json();

    const fullName =
      typeof body.fullName === "string" ? body.fullName.trim() : "";
    const matricNumber =
      typeof body.matricNumber === "string"
        ? body.matricNumber.trim()
        : "";
    const phoneNumber =
      typeof body.phoneNumber === "string"
        ? body.phoneNumber.trim()
        : "";
    const message =
      typeof body.message === "string" ? body.message.trim() : "";
    const termsAccepted = body.termsAccepted === true;

    if (
      !fullName ||
      fullName.length > 100 ||
      !matricNumber ||
      matricNumber.length > 30 ||
      !phoneNumber ||
      phoneNumber.length > 25 ||
      !message ||
      message.length > 1000 ||
      !termsAccepted
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields and accept the terms." },
        { status: 400 }
      );
    }

    // 3. Use the authenticated account as the applicant identity.
    const userId = session.user.id;
    const email = session.user.email;

    if (!email) {
      return NextResponse.json(
        { error: "Your account email could not be verified." },
        { status: 400 }
      );
    }

    const { env } = getCloudflareContext();
    const db = env.questra_db;
    const now = Date.now();
    const applicationId = crypto.randomUUID();

    // 4. Insert the winning application only if the quest is still open.
    // D1 batch runs these statements transactionally.
    const results = await db.batch([
      db.prepare(`
        INSERT INTO quest_applications (
          id,
          questId,
          userId,
          message,
          status,
          createdAt,
          updatedAt,
          fullName,
          matricNumber,
          phoneNumber,
          email,
          termsAccepted
        )
        SELECT
          ?, quests.id, ?, ?, 'accepted', ?, ?, ?, ?, ?, ?, 1
        FROM quests
        WHERE quests.id = ?
          AND quests.status = 'open'
          AND quests.userId != ?
          AND NOT EXISTS (
            SELECT 1
            FROM quest_applications
            WHERE quest_applications.questId = quests.id
              AND quest_applications.status = 'accepted'
          )
      `).bind(
        applicationId,
        userId,
        message,
        now,
        now,
        fullName,
        matricNumber,
        phoneNumber,
        email,
        id,
        userId
      ),

      // 5. Mark the quest as in progress after a successful application.
      db.prepare(`
        UPDATE quests
        SET status = 'in_progress',
            updatedAt = ?
        WHERE id = ?
          AND status = 'open'
          AND EXISTS (
            SELECT 1
            FROM quest_applications
            WHERE quest_applications.questId = quests.id
              AND quest_applications.userId = ?
              AND quest_applications.status = 'accepted'
          )
      `).bind(now, id, userId),
    ]);

    // 6. Check whether this student secured the job.
    if (results[0].meta.changes !== 1) {
      return NextResponse.json(
        {
          error:
            "Sorry, this SideQuest is no longer available. Another student may have secured it.",
        },
        { status: 409 }
      );
    }

    if (results[1].meta.changes !== 1) {
      console.error("Quest status update did not complete:", id);

      return NextResponse.json(
        { error: "Unable to complete your application. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Congratulations! You have secured this SideQuest.",
        applicationId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to submit quest application:", error);

    return NextResponse.json(
      { error: "Something went wrong while submitting your application." },
      { status: 500 }
    );
  }
}