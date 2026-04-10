"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 py-12 px-4">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        <span className="text-text/50 text-sm">
          © {new Date().getFullYear()} AI Video Generator. All rights reserved.
        </span>
        <div className="flex items-center gap-6">
          <Link
            href="/#features"
            className="text-text/60 hover:text-text text-sm transition-colors"
          >
            Features
          </Link>
          <Link
            href="/#examples"
            className="text-text/60 hover:text-text text-sm transition-colors"
          >
            Examples
          </Link>
          <Link
            href="/generate"
            className="text-text/60 hover:text-text text-sm transition-colors"
          >
            Generate
          </Link>
        </div>
      </div>
    </footer>
  );
}
