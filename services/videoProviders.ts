export type Provider = "kling" | "veo";
export type GenerationType = "text-to-video" | "image-to-video";
import crypto from "crypto";

interface CreateVideoParams {
  provider: Provider;
  model: string;
  generationType: GenerationType;
  prompt: string;
  imageUrl?: string;
}

interface ProviderStatusResponse {
  status: "processing" | "completed" | "failed";
  video_url?: string;
  progress?: number;
  error?: string;
}

async function parseResponseBody(res: Response): Promise<any> {
  const raw = await res.text();
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw);
  } catch {
    return { error: raw };
  }
}

function normalizeStatus(raw: string): "processing" | "completed" | "failed" {
  const value = (raw || "").toLowerCase();
  if (["completed", "succeeded", "success", "done", "finished"].includes(value)) {
    return "completed";
  }
  if (["failed", "error", "cancelled", "canceled"].includes(value)) {
    return "failed";
  }
  return "processing";
}

function getKlingAuthHeaders(): HeadersInit {
  const accessKey = process.env.KLING_ACCESS_KEY;
  const secretKey = process.env.KLING_SECRET_KEY;
  const apiKey = process.env.KLING_API_KEY;

  // Prefer AK/SK with JWT bearer token.
  if (accessKey && secretKey) {
    const now = Math.floor(Date.now() / 1000);
    const header = { alg: "HS256", typ: "JWT" };
    const payload = {
      iss: accessKey,
      iat: now - 5,
      nbf: now - 5,
      exp: now + 1800,
    };

    const base64url = (input: string) =>
      Buffer.from(input)
        .toString("base64")
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");

    const encodedHeader = base64url(JSON.stringify(header));
    const encodedPayload = base64url(JSON.stringify(payload));
    const signingInput = `${encodedHeader}.${encodedPayload}`;
    const signature = crypto
      .createHmac("sha256", secretKey)
      .update(signingInput)
      .digest("base64")
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
    const token = `${signingInput}.${signature}`;

    return {
      Authorization: `Bearer ${token}`,
    };
  }

  // Backward-compatible fallback.
  if (apiKey) {
    return {
      Authorization: `Bearer ${apiKey}`,
      "X-API-Key": apiKey,
    };
  }

  throw new Error("Kling credentials missing. Set KLING_ACCESS_KEY and KLING_SECRET_KEY.");
}

async function createWithKling(params: CreateVideoParams): Promise<{ videoId: string }> {
  const base = process.env.KLING_API_BASE_URL || "https://api-singapore.klingai.com";
  const authHeaders = getKlingAuthHeaders();
  const klingMode = process.env.KLING_MODE;
  const defaultPath =
    params.generationType === "image-to-video"
      ? "/v1/videos/image2video"
      : "/v1/videos/text2video";
  const explicitUrl =
    params.generationType === "image-to-video"
      ? process.env.KLING_IMAGE_TO_VIDEO_ENDPOINT
      : process.env.KLING_TEXT_TO_VIDEO_ENDPOINT;
  const url = explicitUrl || `${base}${defaultPath}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
      },
      body: JSON.stringify({
        model: params.model || "kling-v2.6-std",
        prompt: params.prompt,
        image_url: params.imageUrl,
        duration: 5,
        aspect_ratio: "16:9",
        ...(klingMode ? { mode: klingMode } : {}),
      }),
    });
  } catch (err: any) {
    const code = err?.cause?.code || err?.code;
    if (code === "ENOTFOUND") {
      throw new Error(
        `Cannot resolve Kling host in KLING_API_BASE_URL (${base}). Set a reachable host or explicit KLING_*_ENDPOINT values.`
      );
    }
    throw err;
  }

  const data = await parseResponseBody(res);

  if (res.status === 404) {
    throw new Error(
      `Kling endpoint not found (${url}). Set KLING_TEXT_TO_VIDEO_ENDPOINT / KLING_IMAGE_TO_VIDEO_ENDPOINT in .env.`
    );
  }
  if (!res.ok) {
    throw new Error(
      data?.error || data?.message || `Kling request failed (${res.status}) at ${url}`
    );
  }

  const videoId = data.task_id || data.video_id || data.id;
  if (!videoId) {
    throw new Error("Kling response missing video id");
  }
  return { videoId: String(videoId) };
}

async function createWithVeo(params: CreateVideoParams): Promise<{ videoId: string }> {
  const base = process.env.VEO_API_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
  const apiKey = process.env.VEO_API_KEY;
  if (!apiKey) {
    throw new Error("VEO_API_KEY is missing");
  }

  const defaultPath =
    params.generationType === "image-to-video" ? "/videos:imageToVideo" : "/videos:textToVideo";
  const explicitUrl =
    params.generationType === "image-to-video"
      ? process.env.VEO_IMAGE_TO_VIDEO_ENDPOINT
      : process.env.VEO_TEXT_TO_VIDEO_ENDPOINT;
  const url = explicitUrl || `${base}${defaultPath}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      model: params.model,
      prompt: params.prompt,
      image_url: params.imageUrl,
      duration_seconds: 5,
      resolution: "720p",
    }),
  });

  const data = await parseResponseBody(res);
  if (res.status === 404) {
    throw new Error(
      `Veo endpoint not found (${url}). Set VEO_TEXT_TO_VIDEO_ENDPOINT / VEO_IMAGE_TO_VIDEO_ENDPOINT in .env.`
    );
  }
  if (!res.ok) {
    throw new Error(
      data?.error?.message || data?.error || `Veo request failed (${res.status}) at ${url}`
    );
  }

  const videoId = data.video_id || data.id || data.operation?.name;
  if (!videoId) {
    throw new Error("Veo response missing video id");
  }
  return { videoId: String(videoId) };
}

async function getKlingStatus(videoId: string): Promise<ProviderStatusResponse> {
  const base = process.env.KLING_API_BASE_URL || "https://api-singapore.klingai.com";
  const authHeaders = getKlingAuthHeaders();
  const explicitStatusUrl = process.env.KLING_VIDEO_STATUS_ENDPOINT;
  const url = explicitStatusUrl
    ? `${explicitStatusUrl.replace(/\/$/, "")}/${encodeURIComponent(videoId)}`
    : `${base}/v1/videos/${encodeURIComponent(videoId)}`;
  let res: Response;
  try {
    res = await fetch(url, {
      headers: authHeaders,
    });
  } catch (err: any) {
    const code = err?.cause?.code || err?.code;
    if (code === "ENOTFOUND") {
      throw new Error(
        `Cannot resolve Kling host in KLING_API_BASE_URL (${base}). Set a reachable host or explicit KLING_VIDEO_STATUS_ENDPOINT.`
      );
    }
    throw err;
  }
  const data = await parseResponseBody(res);
  if (res.status === 404) {
    throw new Error(
      `Kling status endpoint not found (${url}). Set KLING_VIDEO_STATUS_ENDPOINT in .env.`
    );
  }
  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Kling status failed (${res.status}) at ${url}`);
  }

  return {
    status: normalizeStatus(data.status || data.data?.status),
    video_url:
      data.video_url ||
      data.data?.video_url ||
      data.data?.url ||
      data.output?.video_url,
    progress: data.progress,
    error: data.error,
  };
}

async function getVeoStatus(videoId: string): Promise<ProviderStatusResponse> {
  const base = process.env.VEO_API_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
  const apiKey = process.env.VEO_API_KEY;
  if (!apiKey) {
    throw new Error("VEO_API_KEY is missing");
  }

  const explicitStatusUrl = process.env.VEO_VIDEO_STATUS_ENDPOINT;
  const url = explicitStatusUrl
    ? `${explicitStatusUrl}${explicitStatusUrl.includes("?") ? "&" : "?"}id=${encodeURIComponent(videoId)}`
    : `${base}/videos/${encodeURIComponent(videoId)}`;
  const res = await fetch(url, {
    headers: {
      "x-goog-api-key": apiKey,
    },
  });
  const data = await parseResponseBody(res);
  if (res.status === 404) {
    throw new Error(
      `Veo status endpoint not found (${url}). Set VEO_VIDEO_STATUS_ENDPOINT in .env.`
    );
  }
  if (!res.ok) {
    throw new Error(
      data?.error?.message || data?.error || `Veo status failed (${res.status}) at ${url}`
    );
  }

  return {
    status: normalizeStatus(data.status),
    video_url: data.video_url || data.output?.video_url,
    progress: data.progress,
    error: data.error?.message || data.error,
  };
}

export async function createVideo(params: CreateVideoParams): Promise<{ videoId: string }> {
  if (params.provider === "kling") {
    return createWithKling(params);
  }
  return createWithVeo(params);
}

export async function getProviderVideoStatus(
  provider: Provider,
  videoId: string
): Promise<ProviderStatusResponse> {
  if (provider === "kling") {
    return getKlingStatus(videoId);
  }
  return getVeoStatus(videoId);
}
