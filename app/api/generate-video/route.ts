import { NextRequest, NextResponse } from "next/server";
import { createVideo, Provider, GenerationType } from "@/services/videoProviders";
import { getVideosCollection } from "@/lib/db";
import { uploadImageToS3 } from "@/lib/s3";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const prompt = String(formData.get("prompt") || "").trim();
    const provider = String(formData.get("provider") || "kling") as Provider;
    const model = String(formData.get("model") || "");
    const generationType = String(
      formData.get("generationType") || "text-to-video"
    ) as GenerationType;
    const imageFile = formData.get("image");

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    if (!["kling", "veo", "heygen"].includes(provider)) {
      return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
    }

    if (!["text-to-video", "image-to-video"].includes(generationType)) {
      return NextResponse.json({ error: "Invalid generation type" }, { status: 400 });
    }

    let sourceImageUrl: string | undefined;
    if (generationType === "image-to-video") {
      if (!(imageFile instanceof File)) {
        return NextResponse.json(
          { error: "Image is required for image-to-video" },
          { status: 400 }
        );
      }
      const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
      sourceImageUrl = await uploadImageToS3(
        `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        imageBuffer,
        imageFile.type || "image/jpeg"
      );
    }

    const { videoId } = await createVideo({
      provider,
      model,
      generationType,
      prompt,
      imageUrl: sourceImageUrl,
    });

    const collection = await getVideosCollection();
    await collection.insertOne({
      prompt,
      videoId,
      provider,
      model,
      generationType,
      sourceImageUrl,
      status: "processing",
      createdAt: new Date(),
    });

    return NextResponse.json({ video_id: videoId });
  } catch (error) {
    console.error("Generate video error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to start generation",
      },
      { status: 500 }
    );
  }
}
