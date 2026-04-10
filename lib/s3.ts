import {
  S3Client,
  PutObjectCommand,
} from "@aws-sdk/client-s3";

if (
  !process.env.AWS_ACCESS_KEY_ID ||
  !process.env.AWS_SECRET_ACCESS_KEY ||
  !process.env.AWS_REGION ||
  !process.env.AWS_BUCKET_NAME
) {
  console.warn(
    "AWS S3 env vars (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, AWS_BUCKET_NAME) should be set for video uploads."
  );
}

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET = process.env.AWS_BUCKET_NAME || "";

export async function uploadVideoToS3(
  videoId: string,
  videoBuffer: Buffer
): Promise<string> {
  const key = `videos/${videoId}.mp4`;

  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: videoBuffer,
      ContentType: "video/mp4",
    })
  );

  const region = process.env.AWS_REGION || "us-east-1";
  const url = `https://${BUCKET}.s3.${region}.amazonaws.com/${key}`;
  return url;
}

export async function uploadImageToS3(
  objectId: string,
  imageBuffer: Buffer,
  contentType: string
): Promise<string> {
  const extension = contentType.includes("png") ? "png" : "jpg";
  const key = `inputs/${objectId}.${extension}`;

  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: imageBuffer,
      ContentType: contentType,
    })
  );

  const region = process.env.AWS_REGION || "us-east-1";
  return `https://${BUCKET}.s3.${region}.amazonaws.com/${key}`;
}

export { s3Client };
