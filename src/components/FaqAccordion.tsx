"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FaqItem } from "@/data/content";

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="divide-y divide-brand-lightgrey border-y border-brand-lightgrey">
      {items.map((item, idx) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="bg-brand-white">
            <button
              type="button"
              onClick={() => toggleItem(item.id)}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${item.id}`}
              className="flex w-full items-center justify-between gap-6 py-6 text-left transition-colors hover:text-brand-charcoal"
            >
              <span className="flex items-baseline gap-4">
                <span className="text-xs font-medium tabular-nums text-brand-charcoal/50">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="font-serif text-xl font-medium text-brand-black sm:text-2xl">
                  {item.question}
                </span>
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-brand-black transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              id={`faq-panel-${item.id}`}
              className={`grid transition-all duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr] pb-6 opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden pl-8 pr-4 sm:pl-9">
                <p className="text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
