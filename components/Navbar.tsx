"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function Navbar() {
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold gradient-text">AI Video</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/#features"
              className="text-text/80 hover:text-text transition-colors text-sm font-medium"
            >
              Features
            </Link>
            <Link
              href="/#examples"
              className="text-text/80 hover:text-text transition-colors text-sm font-medium"
            >
              Examples
            </Link>
          </div>

          <Link href="/generate">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm btn-glow transition-shadow"
            >
              Generate Video
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}
