"use client";

import { motion } from "framer-motion";

interface VideoResultProps {
  videoUrl: string;
  prompt: string;
  onDownload?: () => void;
}

export default function VideoResult({
  videoUrl,
  prompt,
  onDownload,
}: VideoResultProps) {
  const handleDownload = () => {
    if (onDownload) {
      onDownload();
    } else {
      const a = document.createElement("a");
      a.href = videoUrl;
      a.download = `ai-video-${Date.now()}.mp4`;
      a.target = "_blank";
      a.click();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="glass-strong rounded-2xl overflow-hidden border border-white/10"
    >
      <div className="aspect-video bg-black/40 relative">
        <video
          src={videoUrl}
          controls
          className="w-full h-full object-contain"
          poster=""
        />
      </div>
      {prompt && (
        <div className="p-4 border-t border-white/5">
          <p className="text-text/70 text-sm mb-3">
            <span className="text-text/50">Prompt:</span> {prompt}
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownload}
            className="px-4 py-2 rounded-lg bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors font-medium text-sm"
          >
            Download Video
          </motion.button>
        </div>
      )}
    </motion.div>
  );
}
