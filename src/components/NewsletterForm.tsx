"use client";

import React, { useState } from "react";
import { useStorefront } from "@/context/StorefrontContext";

export function NewsletterForm() {
  const { data } = useStorefront();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }

    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const json = await res.json();

      if (res.ok && json.ok) {
        setStatus("success");
        setFeedback(json.message || "Subscribed successfully.");
        setEmail("");
      } else {
        setStatus("error");
        setFeedback(
          json.error || "Unable to complete subscription. Please verify configuration."
        );
      }
    } catch {
      setStatus("error");
      setFeedback("Network error while validating subscription.");
    }
  };

  return (
    <section className="border-t border-brand-lightgrey bg-brand-white py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
          {data.homepage.newsletterEyebrow}
        </p>
        <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-brand-black sm:text-4xl">
          {data.homepage.newsletterHeading}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
          {data.homepage.newsletterSubheading}
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            aria-label="Email address for newsletter"
            required
            className="h-12 flex-1 border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black placeholder:text-brand-charcoal/50 focus:border-brand-black focus:bg-brand-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "submitting"}
            className="h-12 bg-brand-black px-8 text-xs font-medium uppercase tracking-[0.16em] text-brand-white transition-colors hover:bg-brand-charcoal disabled:opacity-60"
          >
            {status === "submitting" ? "Checking..." : "Subscribe"}
          </button>
        </form>

        {feedback && (
          <p
            role="status"
            className={`mx-auto mt-4 max-w-lg text-xs leading-relaxed ${
              status === "success" ? "text-emerald-700" : "text-red-700"
            }`}
          >
            {feedback}
          </p>
        )}
      </div>
    </section>
  );
}
