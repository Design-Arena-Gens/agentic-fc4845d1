import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import dayjs from "dayjs";
import { readableFromWebStream } from "../../../lib/stream";
import { uploadToYouTube } from "../../../lib/youtube";
import { generateVideoMetadata } from "../../../lib/ai";

export const runtime = "nodejs";
export const maxDuration = 300;

const payloadSchema = z.object({
  mode: z.enum(["upload", "drive"]),
  topic: z
    .string()
    .min(10, "वीडियो का विवरण कम से कम 10 अक्षरों का होना चाहिए।")
    .max(400),
  keywords: z.string().optional(),
  tone: z.string().optional(),
  language: z.string().default("hi-IN"),
  scheduleType: z.enum(["now", "scheduled"]).default("now"),
  scheduleTime: z.string().optional(),
  driveUrl: z.string().url().optional(),
  categoryId: z.string().default("22"),
});

async function buildVideoStream(formData: FormData, mode: "upload" | "drive") {
  if (mode === "upload") {
    const file = formData.get("videoFile");
    if (!file || !(file instanceof File)) {
      throw new Error("कोई वीडियो फ़ाइल अपलोड नहीं की गई।");
    }
    const fileSize = file.size;
    if (!fileSize) {
      throw new Error("वीडियो फ़ाइल खाली है।");
    }

    const webStream = file.stream();
    const nodeStream = readableFromWebStream(webStream);
    return {
      stream: nodeStream,
      mimeType: file.type,
    };
  }

  const driveUrl = formData.get("driveUrl");
  if (!driveUrl || typeof driveUrl !== "string") {
    throw new Error("ड्राइव लिंक प्रदान करें।");
  }

  const response = await fetch(driveUrl);
  if (!response.ok || !response.body) {
    throw new Error("ड्राइव लिंक से वीडियो डाउनलोड नहीं किया जा सका।");
  }
  const nodeStream = readableFromWebStream(response.body);
  const mimeType = response.headers.get("content-type") ?? undefined;

  return {
    stream: nodeStream,
    mimeType,
  };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const raw: Record<string, unknown> = {};
    formData.forEach((value, key) => {
      if (value instanceof File) {
        return;
      }
      raw[key] = value;
    });

    const parsed = payloadSchema.parse(raw);
    const scheduleDate =
      parsed.scheduleType === "scheduled" && parsed.scheduleTime
        ? dayjs(parsed.scheduleTime)
        : null;

    if (scheduleDate && !scheduleDate.isValid()) {
      throw new Error("शेड्यूल समय मान्य नहीं है।");
    }

    if (parsed.mode === "drive" && !parsed.driveUrl) {
      throw new Error("ड्राइव लिंक ज़रूरी है।");
    }

    const metadata = await generateVideoMetadata({
      topic: parsed.topic,
      keywords: parsed.keywords,
      tone: parsed.tone,
      language: parsed.language,
    });

    const { stream, mimeType } = await buildVideoStream(formData, parsed.mode);

    const videoResponse = await uploadToYouTube({
      stream,
      mimeType,
      title: metadata.title,
      description: metadata.description,
      tags: metadata.tags,
      privacyStatus: scheduleDate ? "private" : "public",
      publishAt: scheduleDate ? scheduleDate.toISOString() : undefined,
      categoryId: parsed.categoryId,
    });

    return NextResponse.json(
      {
        message: "वीडियो सफलतापूर्वक अपलोड हो गया।",
        metadata,
        youtube: {
          id: videoResponse.id,
          status: videoResponse.status,
          url: videoResponse.id
            ? `https://www.youtube.com/watch?v=${videoResponse.id}`
            : null,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[videos:POST]", error);
    const message =
      error instanceof Error
        ? error.message
        : "वीडियो अपलोड करते समय कोई त्रुटि हुई।";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
