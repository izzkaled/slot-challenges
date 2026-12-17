import { NextResponse } from "next/server";
import type { Challenge, ChallengeLevel } from "@/lib/challenge";
import { getSql } from "@/lib/db";

type SyncPayload = {
  deviceId: string;
  challenges?: Challenge[];
  completedTechIndexes?: number[];
};

type ChallengeRow = {
  id: string;
  created_at: string;
  sentence: string;
  domain: string;
  system_type: string;
  tech: string;
  domain_index: number;
  system_index: number;
  tech_index: number;
  level: ChallengeLevel;
  checklist: boolean[];
  saved: boolean;
  completed: boolean;
  timer_enabled: boolean;
};

function isValidDeviceId(id: unknown): id is string {
  return typeof id === "string" && id.length >= 8 && id.length <= 80;
}

function rowToChallenge(row: ChallengeRow): Challenge {
  return {
    id: row.id,
    createdAt: row.created_at,
    sentence: row.sentence,
    domain: row.domain as Challenge["domain"],
    system: row.system_type as Challenge["system"],
    tech: row.tech as Challenge["tech"],
    domainIndex: row.domain_index,
    systemIndex: row.system_index,
    techIndex: row.tech_index,
    level: row.level,
    checklist: row.checklist,
    saved: row.saved,
    completed: row.completed,
    timerEnabled: row.timer_enabled,
  };
}

async function ensureDevice(deviceId: string) {
  const sql = getSql();
  await sql`INSERT INTO devices (id) VALUES (${deviceId}) ON CONFLICT (id) DO NOTHING`;
}

export async function GET(request: Request) {
  try {
    const deviceId = new URL(request.url).searchParams.get("deviceId");
    if (!isValidDeviceId(deviceId)) {
      return NextResponse.json({ error: "Invalid deviceId" }, { status: 400 });
    }

    await ensureDevice(deviceId);
    const sql = getSql();

    const challenges = (await sql`
      SELECT
        id, created_at, sentence, domain, system_type, tech,
        domain_index, system_index, tech_index, level, checklist,
        saved, completed, timer_enabled
      FROM challenges
      WHERE device_id = ${deviceId}
      ORDER BY created_at DESC
      LIMIT 40
    `) as ChallengeRow[];

    const techRows = (await sql`
      SELECT tech_index
      FROM completed_tech
      WHERE device_id = ${deviceId}
      ORDER BY tech_index ASC
    `) as { tech_index: number }[];

    return NextResponse.json({
      challenges: challenges.map(rowToChallenge),
      completedTechIndexes: techRows.map((row) => row.tech_index),
    });
  } catch (error) {
    console.error("GET /api/sync", error);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SyncPayload;
    if (!isValidDeviceId(body.deviceId)) {
      return NextResponse.json({ error: "Invalid deviceId" }, { status: 400 });
    }

    await ensureDevice(body.deviceId);
    const sql = getSql();
    const challenges = body.challenges ?? [];
    const completedTechIndexes = body.completedTechIndexes ?? [];

    for (const challenge of challenges) {
      if (!challenge?.id) continue;
      await sql`
        INSERT INTO challenges (
          id, device_id, created_at, sentence, domain, system_type, tech,
          domain_index, system_index, tech_index, level, checklist,
          saved, completed, timer_enabled, updated_at
        ) VALUES (
          ${challenge.id},
          ${body.deviceId},
          ${challenge.createdAt},
          ${challenge.sentence},
          ${challenge.domain},
          ${challenge.system},
          ${challenge.tech},
          ${challenge.domainIndex},
          ${challenge.systemIndex},
          ${challenge.techIndex},
          ${challenge.level},
          ${challenge.checklist},
          ${challenge.saved},
          ${challenge.completed},
          ${challenge.timerEnabled},
          now()
        )
        ON CONFLICT (id) DO UPDATE SET
          sentence = EXCLUDED.sentence,
          checklist = EXCLUDED.checklist,
          saved = EXCLUDED.saved,
          completed = EXCLUDED.completed,
          timer_enabled = EXCLUDED.timer_enabled,
          updated_at = now()
      `;
    }

    for (const techIndex of completedTechIndexes) {
      if (!Number.isInteger(techIndex) || techIndex < 0 || techIndex > 99) {
        continue;
      }
      await sql`
        INSERT INTO completed_tech (device_id, tech_index)
        VALUES (${body.deviceId}, ${techIndex})
        ON CONFLICT (device_id, tech_index) DO NOTHING
      `;
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/sync", error);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
