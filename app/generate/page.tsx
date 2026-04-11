"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import VideoResult from "@/components/VideoResult";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";

const POLL_INTERVAL_MS = 5000;
type Provider = "kling" | "veo" | "heygen";
type GenerationType = "text-to-video" | "image-to-video";

/** HeyGen: values map to API `orientation` (auto = omit). */
const MODELS: Record<Provider, string[]> = {
  kling: ["kling-v1", "kling-v1.6"],
  veo: ["veo-2", "veo-3-fast"],
  heygen: ["auto", "landscape", "portrait"],
};

async function parseApiJson(res: Response) {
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

function GenerateContent() {
  const searchParams = useSearchParams();
  const initialPrompt = searchParams.get("prompt") || "";

  const [prompt, setPrompt] = useState(initialPrompt);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "generating" | "polling" | "completed" | "failed">("idle");
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<Provider>("kling");
  const [generationType, setGenerationType] = useState<GenerationType>("text-to-video");
  const [model, setModel] = useState(MODELS.kling[0]);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const pollStatus = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/video-status?id=${encodeURIComponent(id)}`);
      const data = await parseApiJson(res);

      if (data.status === "completed" && data.videoUrl) {
        setVideoUrl(data.videoUrl);
        setStatus("completed");
        return;
      }

      if (data.status === "failed") {
        setError(data.error || "Generation failed");
        setStatus("failed");
        return;
      }

      setTimeout(() => pollStatus(id), POLL_INTERVAL_MS);
    } catch {
      setError("Failed to check status");
      setStatus("failed");
    }
  }, []);

  const startGeneration = useCallback(async (userPrompt: string) => {
    setPrompt(userPrompt);
    setVideoId(null);
    setVideoUrl(null);
    setError(null);
    setStatus("generating");

    try {
      const payload = new FormData();
      payload.append("prompt", userPrompt);
      payload.append("provider", provider);
      payload.append("model", model);
      payload.append("generationType", generationType);
      if (generationType === "image-to-video" && imageFile) {
        payload.append("image", imageFile);
      }

      const res = await fetch("/api/generate-video", {
        method: "POST",
        body: payload,
      });

      const data = await parseApiJson(res);

      if (!res.ok) {
        throw new Error(data.error || "Failed to start generation");
      }

      const id = data.video_id;
      setVideoId(id);
      setStatus("polling");
      pollStatus(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("failed");
    }
  }, [pollStatus, provider, model, generationType, imageFile]);

  const hasAutoStarted = useRef(false);
  useEffect(() => {
    if (initialPrompt && !hasAutoStarted.current) {
      hasAutoStarted.current = true;
      startGeneration(initialPrompt);
    }
  }, [initialPrompt, startGeneration]);

  const isLoading = status === "generating" || status === "polling";

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl sm:text-3xl font-bold text-center mb-8"
          >
            Generate <span className="gradient-text">Video</span>
          </motion.h1>

          {status === "idle" && (
            <motion.form
              onSubmit={(e) => {
                e.preventDefault();
                if (prompt.trim()) {
                  startGeneration(prompt.trim());
                }
              }}
              className="glass-strong rounded-2xl p-5 border border-white/10 space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="grid sm:grid-cols-3 gap-3">
                <select
                  value={provider}
                  onChange={(e) => {
                    const next = e.target.value as Provider;
                    setProvider(next);
                    setModel(MODELS[next][0]);
                  }}
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="kling">Kling</option>
                  <option value="veo">Google Veo</option>
                  <option value="heygen">HeyGen (Video Agent)</option>
                </select>
                <select
                  value={generationType}
                  onChange={(e) => setGenerationType(e.target.value as GenerationType)}
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="text-to-video">Text to Video</option>
                  <option value="image-to-video">Image to Video</option>
                </select>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm"
                >
                  {MODELS[provider].map((m) => (
                    <option key={m} value={m}>
                      {provider === "heygen"
                        ? m === "auto"
                          ? "Auto orientation"
                          : m.charAt(0).toUpperCase() + m.slice(1)
                        : m}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the video you want to create..."
                rows={4}
                className="w-full bg-transparent px-4 py-3 text-text placeholder:text-text/40 resize-none focus:outline-none text-lg border border-white/10 rounded-xl"
              />

              {generationType === "image-to-video" && (
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-text/80 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-primary/20 file:text-primary"
                  />
                  {imageFile && (
                    <p className="text-xs text-text/60">Selected: {imageFile.name}</p>
                  )}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={
                    !prompt.trim() ||
                    (generationType === "image-to-video" && !imageFile)
                  }
                  className="px-8 py-3 rounded-xl bg-gradient-to-r from-primary via-primary to-secondary text-white font-semibold btn-glow disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Generate Video
                </button>
              </div>
            </motion.form>
          )}

          <AnimatePresence mode="wait">
            {isLoading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-strong rounded-2xl p-12 border border-white/10 text-center"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                <p className="text-text/80 font-medium mb-1">
                  {status === "generating" ? "Starting generation..." : "Creating your video..."}
                </p>
                <p className="text-text/50 text-sm">
                  This usually takes a few minutes. We&apos;ll update when it&apos;s ready.
                </p>
              </motion.div>
            )}

            {status === "failed" && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass rounded-2xl p-6 border border-accent/30 bg-accent/5"
              >
                <p className="text-accent font-medium mb-2">Something went wrong</p>
                <p className="text-text/70 text-sm mb-4">{error}</p>
                <button
                  onClick={() => { setStatus("idle"); setError(null); }}
                  className="px-4 py-2 rounded-lg bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors text-sm font-medium"
                >
                  Try again
                </button>
              </motion.div>
            )}

            {status === "completed" && videoUrl && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8"
              >
                <VideoResult
                  videoUrl={videoUrl}
                  prompt={prompt}
                />
                <div className="mt-6 text-center">
                  <button
                    onClick={() => {
                      setStatus("idle");
                      setVideoUrl(null);
                      setVideoId(null);
                    }}
                    className="text-text/60 hover:text-text text-sm font-medium"
                  >
                    Generate another video
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {status !== "idle" && !isLoading && status !== "completed" && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setStatus("idle")}
                className="text-text/70 hover:text-text text-sm"
              >
                Try another prompt
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function GeneratePage() {
  return (
    <Suspense fallback={
      <>
        <Navbar />
        <main className="min-h-screen pt-24 pb-16 px-4 flex items-center justify-center">
          <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </main>
        <Footer />
      </>
    }>
      <GenerateContent />
    </Suspense>
  );
}
