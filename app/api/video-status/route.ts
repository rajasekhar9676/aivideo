import { NextRequest, NextResponse } from "next/server";
import { getProviderVideoStatus, Provider } from "@/services/videoProviders";
import { getVideosCollection } from "@/lib/db";
import { uploadVideoToS3 } from "@/lib/s3";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "Video id is required" },
      { status: 400 }
    );
  }

  try {
    const collection = await getVideosCollection();
    const doc = await collection.findOne({ videoId: id });
    const provider = (doc?.provider || "kling") as Provider;
    const statusResult = await getProviderVideoStatus(provider, id);

    if (statusResult.status === "completed" && statusResult.video_url) {
      if (doc?.videoUrl) {
        return NextResponse.json({
          status: "completed",
          videoUrl: doc.videoUrl,
        });
      }

      try {
        const videoRes = await fetch(statusResult.video_url);
        const arrayBuffer = await videoRes.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const s3Url = await uploadVideoToS3(id, buffer);

        await collection.updateOne(
          { videoId: id },
          {
            $set: {
              videoUrl: s3Url,
              status: "completed",
            },
          }
        );

        return NextResponse.json({
          status: "completed",
          videoUrl: s3Url,
        });
      } catch (uploadError) {
        console.error("S3 upload error:", uploadError);
        await getVideosCollection().then((c) =>
          c.updateOne(
            { videoId: id },
            { $set: { status: "failed" } }
          )
        );
        return NextResponse.json(
          { status: "failed", error: "Failed to upload video" },
          { status: 500 }
        );
      }
    }

    if (statusResult.status === "failed") {
      await collection.updateOne(
        { videoId: id },
        { $set: { status: "failed" } }
      );
      return NextResponse.json({
        status: "failed",
        error: statusResult.error,
      });
    }

    return NextResponse.json({
      status: statusResult.status,
      progress: statusResult.progress,
    });
  } catch (error) {
    console.error("Video status error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to get status",
      },
      { status: 500 }
    );
  }
}
