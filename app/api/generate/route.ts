import { NextResponse } from "next/server";
import { generateForTopic } from "@/lib/generateContent";

type RequestBody = {
  topic?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody;
    const topic = body.topic ?? "";
    const result = await generateForTopic(topic);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Generation error", error);
    const message =
      error instanceof Error && error.message ? error.message : "Failed to generate content";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
