"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface PromptBoxProps {
  onGenerate: (prompt: string) => void;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
}

export default function PromptBox({
  onGenerate,
  isLoading = false,
  placeholder = "Describe the video you want to create...",
  className = "",
}: PromptBoxProps) {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed && !isLoading) {
      onGenerate(trimmed);
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className={`w-full max-w-2xl mx-auto ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="glass-strong rounded-2xl p-2 border border-white/10 focus-within:border-primary/50 transition-colors">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={placeholder}
          disabled={isLoading}
          rows={4}
          className="w-full bg-transparent px-4 py-3 text-text placeholder:text-text/40 resize-none focus:outline-none text-lg"
        />
        <div className="flex justify-end pt-2">
          <motion.button
            type="submit"
            disabled={!prompt.trim() || isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-primary via-primary to-secondary text-white font-semibold btn-glow disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              "Generate Video"
            )}
          </motion.button>
        </div>
      </div>
    </motion.form>
  );
}
