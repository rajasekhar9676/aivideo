"use client";

import { useRouter } from "next/navigation";
import PromptBox from "./PromptBox";

export default function LandingPrompt() {
  const router = useRouter();

  const handleGenerate = (prompt: string) => {
    const params = new URLSearchParams({ prompt });
    router.push(`/generate?${params.toString()}`);
  };

  return (
    <PromptBox
      onGenerate={handleGenerate}
      placeholder="Describe the video you want to create..."
    />
  );
}
