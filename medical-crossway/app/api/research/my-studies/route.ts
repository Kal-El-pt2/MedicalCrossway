import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

type MyStudyRow = {
  id: string;
  title: string;
  status: "in_process" | "published";
  stage: string;
  studyType: string;
  field: string;
  topic: string;
  keywords: string[];
  summary: string;
  leadName: string | null;
  hoursPerWeek: string | null;
  duration: string | null;
  publishedJournal: string | null;
  role: string | null;
  acceptedAt: Date;
};

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Sign in to view your studies." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const studies = await prisma.$queryRaw<MyStudyRow[]>`
      SELECT
        study.id::text AS id,
        study.title,
        study.status,
        study.stage,
        study.study_type AS "studyType",
        study.field,
        study.topic,
        study.keywords,
        study.summary,
        study.lead_name AS "leadName",
        study.hours_per_week AS "hoursPerWeek",
        study.duration,
        study.published_journal AS "publishedJournal",
        participant.role,
        participant.accepted_at AS "acceptedAt"
      FROM public.research_study_participants AS participant
      INNER JOIN public.research_studies AS study
        ON study.id = participant.research_study_id
      WHERE participant.user_id = ${session.user.id}
        AND participant.status = 'accepted'
      ORDER BY participant.accepted_at DESC, study.updated_at DESC
    `;

    return NextResponse.json(
      { studies },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not load accepted studies", error);
    return NextResponse.json(
      { error: "Your studies are unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
