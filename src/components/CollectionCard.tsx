import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CmsCollection } from "@/lib/cmsTypes";

interface CollectionCardProps {
  collection: CmsCollection;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <article className="group flex flex-col border border-brand-lightgrey bg-brand-white transition-shadow duration-300 hover:shadow-card">
      <div className="aspect-[4/3] w-full overflow-hidden border-b border-brand-lightgrey bg-brand-offwhite p-4">
        <img
          src={collection.image}
          alt={collection.imageAlt || collection.name}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h3 className="font-serif text-2xl font-medium text-brand-black">
            {collection.name}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-brand-charcoal/85">
            {collection.description}
          </p>
        </div>

        <div className="mt-6 pt-2">
          <Link
            href={`/shop?collection=${encodeURIComponent(collection.slug)}`}
            className="inline-flex w-full items-center justify-center gap-2 bg-brand-black px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-brand-white transition-colors hover:bg-brand-charcoal"
          >
            Explore Collection
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
