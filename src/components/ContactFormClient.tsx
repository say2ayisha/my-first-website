"use client";

import React, { useState } from "react";

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  fullName: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

export function ContactFormClient() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.fullName.trim().length < 2) {
      setStatus("error");
      setFeedback("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }
    if (form.phone.replace(/[^\d]/g, "").length < 10) {
      setStatus("error");
      setFeedback("Please enter a valid 10-digit phone number.");
      return;
    }
    if (form.subject.trim().length < 2) {
      setStatus("error");
      setFeedback("Please enter a subject.");
      return;
    }
    if (form.message.trim().length < 10) {
      setStatus("error");
      setFeedback("Please enter a message of at least 10 characters.");
      return;
    }

    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok && data.ok) {
        setStatus("success");
        setFeedback(data.message || "Your message has been sent.");
        setForm(INITIAL_FORM);
      } else {
        setStatus("error");
        setFeedback(data.error || "Unable to send message right now.");
      }
    } catch {
      setStatus("error");
      setFeedback("Network error while submitting contact form.");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-fullName"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-brand-charcoal"
          >
            Full Name *
          </label>
          <input
            id="contact-fullName"
            name="fullName"
            type="text"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Your full name"
            required
            className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-brand-charcoal"
          >
            Email Address *
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-brand-charcoal"
          >
            Phone Number *
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98765 43210"
            required
            className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-brand-charcoal"
          >
            Subject *
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            value={form.subject}
            onChange={handleChange}
            placeholder="Product inquiry, bulk order, support..."
            required
            className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-brand-charcoal"
        >
          Message *
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          value={form.message}
          onChange={handleChange}
          placeholder="Tell us about your project, surface area, or inquiry..."
          required
          className="w-full border border-brand-lightgrey bg-brand-offwhite p-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
        />
      </div>

      {feedback && (
        <div
          role="status"
          className={`border px-4 py-3 text-xs leading-relaxed ${
            status === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex h-12 items-center justify-center bg-brand-black px-8 text-xs font-medium uppercase tracking-[0.16em] text-brand-white transition-colors hover:bg-brand-charcoal disabled:opacity-60"
      >
        {status === "submitting" ? "Sending..." : "Submit Message"}
      </button>
    </form>
  );
}
