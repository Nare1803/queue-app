import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedQueue — Patient Queue",
  description: "Real-time patient queue management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen grain antialiased">
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg-secondary)]/90 backdrop-blur-xl border-b border-[var(--border-light)]">
          <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
            {/* Logo */}
            <a href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center shadow-sm">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="text-white"
                >
                  <path
                    d="M7 3v4H3v2h4v4h2V9h4V7H9V3H7Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <span className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                Med<span className="text-[var(--accent)]">Queue</span>
              </span>
            </a>

            {/* Navigation */}
            <div className="flex items-center gap-1 bg-[var(--bg-primary)] rounded-full p-1 border border-[var(--border-light)]">
              <a
                href="/doctor"
                className="px-4 py-1.5 rounded-full text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-secondary)] transition-all duration-200"
              >
                Doctor Panel
              </a>
              <a
                href="/waiting-room"
                className="px-4 py-1.5 rounded-full text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-secondary)] transition-all duration-200"
              >
                Waiting Room
              </a>
            </div>
          </div>
        </nav>
        <main className="pt-16">{children}</main>
      </body>
    </html>
  );
}
