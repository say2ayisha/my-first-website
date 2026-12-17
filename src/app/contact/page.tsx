"use client";

import React from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone, Share2 } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { ContactFormClient } from "@/components/ContactFormClient";

export default function ContactPage() {
  const { data } = useStorefront();

  return (
    <div className="bg-brand-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-brand-lightgrey pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
            {data.contactPage.eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-brand-black sm:text-5xl">
            {data.contactPage.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
            {data.contactPage.subheading}
          </p>
        </header>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Contact Information */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="border border-brand-lightgrey bg-brand-offwhite p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-charcoal/70">
                Business & Support Details
              </p>
              <h2 className="mt-2 font-serif text-2xl font-medium text-brand-black">
                {data.contactPage.studioHeading}
              </h2>

              <ul className="mt-6 space-y-5 text-sm text-brand-charcoal">
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-black" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                      Business Email
                    </p>
                    <p className="mt-0.5">{data.company.email}</p>
                    {data.company.supportEmail && data.company.supportEmail !== data.company.email && (
                      <p className="mt-0.5 text-xs text-brand-charcoal/80">
                        Support: {data.company.supportEmail}
                      </p>
                    )}
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-black" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                      Phone Number
                    </p>
                    <p className="mt-0.5">{data.company.phone}</p>
                  </div>
                </li>

                {data.company.whatsappNumber && (
                  <li className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-black" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                        WhatsApp Business
                      </p>
                      <p className="mt-0.5">{data.company.whatsappNumber}</p>
                    </div>
                  </li>
                )}

                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-black" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                      Business Address
                    </p>
                    <p className="mt-0.5">{data.company.addressLine1}</p>
                    <p>{data.company.addressLine2}</p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-black" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                      Working Hours
                    </p>
                    <p className="mt-0.5">{data.company.workingHours}</p>
                  </div>
                </li>

                {data.company.socialLinks.length > 0 && (
                  <li className="flex items-start gap-3">
                    <Share2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-black" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                        Social Media Accounts
                      </p>
                      <div className="mt-1 flex flex-wrap gap-3">
                        {data.company.socialLinks.map((social) => (
                          <a
                            key={social.id}
                            href={social.href}
                            className="text-xs underline underline-offset-4 hover:text-brand-black"
                          >
                            {social.label} ({social.handle})
                          </a>
                        ))}
                      </div>
                    </div>
                  </li>
                )}
              </ul>
            </div>
          </aside>

          {/* Contact Form */}
          <div className="border border-brand-lightgrey bg-brand-white p-7 sm:p-10 lg:col-span-7">
            <h2 className="font-serif text-2xl font-medium text-brand-black">
              {data.contactPage.formHeading}
            </h2>
            <p className="mt-1 text-sm text-brand-charcoal/80">
              {data.contactPage.formSubheading}
            </p>
            <div className="mt-6">
              <ContactFormClient />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
