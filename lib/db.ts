import { MongoClient, Db } from "mongodb";

const options = {};

let clientPromise: Promise<MongoClient> | null = null;

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Please add MONGODB_URI to your .env.local");
  }
  if (process.env.NODE_ENV === "development" && global._mongoClientPromise) {
    return global._mongoClientPromise;
  }
  if (!clientPromise) {
    const client = new MongoClient(uri, options);
    clientPromise = client.connect();
    if (process.env.NODE_ENV === "development") {
      global._mongoClientPromise = clientPromise;
    }
  }
  return clientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db();
}

export async function getVideosCollection() {
  const db = await getDb();
  return db.collection<VideoDocument>("videos");
}

export interface VideoDocument {
  _id?: string;
  prompt: string;
  videoId: string;
  provider?: "kling" | "veo" | "heygen";
  model?: string;
  generationType?: "text-to-video" | "image-to-video";
  sourceImageUrl?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  status: "processing" | "completed" | "failed";
  createdAt: Date;
}
