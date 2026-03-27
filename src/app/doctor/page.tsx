"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabaseClient";

export default function DoctorPage() {
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justCalled, setJustCalled] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function fetchCurrent() {
      const { data, error } = await supabase
        .from("queue")
        .select("current_number")
        .eq("id", 1)
        .single();

      if (error) {
        setError("Could not load queue. Check your Supabase connection.");
        return;
      }
      setCurrentNumber(data.current_number);
    }
    fetchCurrent();
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel("doctor-queue-sync")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "queue",
          filter: "id=eq.1",
        },
        (payload) => {
          setCurrentNumber(payload.new.current_number);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const callNext = useCallback(async () => {
    if (currentNumber === null || loading) return;

    setLoading(true);
    setError(null);

    const nextNumber = currentNumber + 1;

    const { error: updateError } = await supabase
      .from("queue")
      .update({ current_number: nextNumber })
      .eq("id", 1);

    if (updateError) {
      setError("Failed to update queue. Please try again.");
      setLoading(false);
      return;
    }

    setCurrentNumber(nextNumber);
    setJustCalled(true);
    setLoading(false);
    setTimeout(() => setJustCalled(false), 1200);
  }, [currentNumber, loading]);

  const resetQueue = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { error: updateError } = await supabase
      .from("queue")
      .update({ current_number: 0 })
      .eq("id", 1);

    if (updateError) {
      setError("Failed to reset queue.");
      setLoading(false);
      return;
    }

    setCurrentNumber(0);
    setLoading(false);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-24">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10 fade-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--accent-soft)] border border-[var(--accent)]/10 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] soft-pulse" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
              Doctor Panel
            </span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)] mb-2">
            Queue Control
          </h1>
          <p className="text-[var(--text-secondary)] text-[15px]">
            Call the next patient in line
          </p>
        </div>

        {/* Main Card */}
        <div
          className="bg-[var(--bg-secondary)] rounded-3xl border border-[var(--border)] p-8 fade-up delay-1"
          style={{ boxShadow: "var(--shadow-md)" }}
        >
          {/* Current Number */}
          <div className="text-center mb-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--text-tertiary)] mb-4">
              Currently Serving
            </p>
            <div className="relative inline-flex items-center justify-center">
              {/* Background circle */}
              <div className="w-36 h-36 rounded-full bg-[var(--accent-soft)] border-2 border-[var(--accent)]/10 flex items-center justify-center">
                <span
                  className={`text-6xl font-extrabold tabular-nums text-[var(--accent)] leading-none ${
                    justCalled ? "number-enter" : ""
                  }`}
                  key={currentNumber}
                >
                  {currentNumber !== null
                    ? String(currentNumber).padStart(2, "0")
                    : "––"}
                </span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-[var(--border-light)] mb-8" />

          {/* Error */}
          {error && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-[13px] text-center">
              {error}
            </div>
          )}

          {/* Call Next Button */}
          <button
            onClick={callNext}
            disabled={loading || currentNumber === null}
            className="w-full py-4 rounded-2xl font-semibold text-[17px] text-white
                       bg-[var(--accent)] hover:bg-[var(--accent-light)]
                       active:scale-[0.98]
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-200
                       flex items-center justify-center gap-2.5"
            style={{ boxShadow: "0 4px 16px rgba(13, 147, 115, 0.25)" }}
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                Calling…
              </>
            ) : (
              <>
                {/* Arrow right icon */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
                Call Next Patient
              </>
            )}
          </button>

          {/* Reset */}
          <div className="mt-4 text-center">
            <button
              onClick={resetQueue}
              disabled={loading || currentNumber === null || currentNumber === 0}
              className="text-[13px] font-medium text-[var(--text-tertiary)]
                         hover:text-[var(--danger)]
                         disabled:opacity-30 disabled:cursor-not-allowed
                         transition-colors duration-200"
            >
              Reset queue to zero
            </button>
          </div>
        </div>

        {/* Footer hint */}
        <p className="mt-6 text-center text-[12px] text-[var(--text-tertiary)] fade-up delay-3">
          Open{" "}
          <a href="/waiting-room" className="underline hover:text-[var(--accent)] transition-colors">
            /waiting-room
          </a>{" "}
          on the display screen for patients
        </p>
      </div>
    </div>
  );
}
