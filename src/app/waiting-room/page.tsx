"use client";

import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabaseClient";

export default function WaitingRoomPage() {
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const prevNumber = useRef<number | null>(null);

  useEffect(() => {
    const supabase = createClient();

    async function fetchInitial() {
      const { data, error: fetchError } = await supabase
        .from("queue")
        .select("current_number")
        .eq("id", 1)
        .single();

      if (fetchError) {
        setError("Could not connect to queue. Please check the setup.");
        return;
      }
      setCurrentNumber(data.current_number);
      prevNumber.current = data.current_number;
    }

    fetchInitial();

    const channel = supabase
      .channel("waiting-room-queue")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "queue",
          filter: "id=eq.1",
        },
        (payload) => {
          const newNum = payload.new.current_number;
          setCurrentNumber(newNum);

          if (newNum !== prevNumber.current) {
            setFlash(true);
            prevNumber.current = newNum;
            setTimeout(() => setFlash(false), 800);
          }
        }
      )
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-20 relative overflow-hidden">
      {/* Decorative background shapes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-[30%] -right-[15%] w-[60vw] h-[60vw] rounded-full opacity-[0.04]"
          style={{
            background:
              "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-[20%] -left-[10%] w-[40vw] h-[40vw] rounded-full opacity-[0.03]"
          style={{
            background:
              "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Live status badge */}
      <div className="fixed top-20 right-6 z-10">
        <div
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border)]"
          style={{ boxShadow: "var(--shadow-sm)" }}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              connected
                ? "bg-[var(--success)] soft-pulse"
                : "bg-[var(--danger)]"
            }`}
          />
          <span className="text-[12px] font-semibold text-[var(--text-secondary)]">
            {connected ? "Live" : "Connecting…"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center">
        {/* "Now Serving" label */}
        <div className="mb-6 fade-up">
          <span className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[var(--text-tertiary)]">
            Now Serving
          </span>
        </div>

        {/* Giant number */}
        <div className="relative fade-up delay-1">
          {/* Glow ring */}
          <div
            className="absolute inset-0 rounded-full ring-breathe pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, var(--accent) 0%, transparent 60%)",
              opacity: 0.06,
              margin: "-60px",
            }}
          />

          {/* The number */}
          <div
            className={`relative font-extrabold tabular-nums leading-none select-none text-[var(--text-primary)] ${
              flash ? "number-enter" : ""
            }`}
            style={{
              fontSize: "clamp(9rem, 28vw, 20rem)",
              letterSpacing: "-0.03em",
            }}
            key={currentNumber}
          >
            {currentNumber !== null ? (
              String(currentNumber).padStart(2, "0")
            ) : (
              <span className="text-[var(--text-tertiary)]">––</span>
            )}
          </div>
        </div>

        {/* Accent line */}
        <div className="mt-8 mb-6 mx-auto w-12 h-1 rounded-full bg-[var(--accent)] opacity-40 fade-up delay-2" />

        {/* Instruction */}
        <div className="fade-up delay-3">
          <p className="font-serif text-xl text-[var(--text-secondary)] italic">
            Please proceed to the doctor&apos;s office
          </p>
          <p className="mt-2 text-[14px] text-[var(--text-tertiary)]">
            when your number appears on screen
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-10 px-5 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-[14px] text-center">
          {error}
        </div>
      )}

      {/* Footer */}
      <div className="fixed bottom-5 left-0 right-0 text-center">
        <div className="inline-flex items-center gap-2 text-[var(--text-tertiary)]">
          <div className="w-5 h-5 rounded-md bg-[var(--accent)] flex items-center justify-center">
            <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
              <path d="M7 3v4H3v2h4v4h2V9h4V7H9V3H7Z" fill="white" />
            </svg>
          </div>
          <span className="text-[11px] font-medium">
            MedQueue — updates automatically
          </span>
        </div>
      </div>
    </div>
  );
}
