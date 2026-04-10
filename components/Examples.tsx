"use client";

import { motion } from "framer-motion";

const examples = [
  {
    prompt: "A serene sunset over the ocean with waves gently rolling",
    placeholder: "sunset",
  },
  {
    prompt: "A futuristic city with flying cars and neon lights at night",
    placeholder: "city",
  },
  {
    prompt: "A cute robot dancing in a minimalist white room",
    placeholder: "robot",
  },
];

export default function Examples() {
  return (
    <section id="examples" className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl sm:text-4xl font-bold text-center mb-4"
        >
          Example <span className="gradient-text">Videos</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-text/70 text-center max-w-2xl mx-auto mb-16"
        >
          Sample prompts that work great. Try similar ideas or your own.
        </motion.p>

        <div className="grid md:grid-cols-3 gap-8">
          {examples.map((ex, i) => (
            <motion.div
              key={ex.prompt}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl overflow-hidden border border-white/5"
            >
              <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/10 flex items-center justify-center">
                <span className="text-6xl opacity-60">{ex.placeholder === "sunset" ? "🌅" : ex.placeholder === "city" ? "🌃" : "🤖"}</span>
              </div>
              <div className="p-4">
                <p className="text-text/80 text-sm line-clamp-2">&ldquo;{ex.prompt}&rdquo;</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
