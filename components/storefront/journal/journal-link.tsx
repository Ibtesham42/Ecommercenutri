import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { BlogListItem } from "@/lib/queries/blog";

/** Product page → Journal: one real story about this item ("Ways to enjoy it"),
 *  as a compact photo + title link under the product details. */
export function JournalLink({ post, className }: { post: BlogListItem; className?: string }) {
  const recipe = /recipe/i.test(`${post.tag ?? ""} ${post.title}`);
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group flex items-center gap-4 rounded-xl bg-haldi-wash p-3 pr-4 outline-none transition-shadow hover:shadow-elev-2 focus-visible:ring-[3px] focus-visible:ring-ring/50 ${className ?? ""}`}
    >
      {post.coverImage && (
        <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-oat sm:size-20">
          <Image src={post.coverImage} alt="" fill sizes="80px" className="object-cover" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold tracking-[0.14em] text-haldi-text uppercase">
          {recipe ? "Ways to enjoy it" : "From the Journal"}
        </span>
        <span className="mt-1 line-clamp-2 block font-heading text-[15px] leading-snug text-foreground group-hover:text-primary sm:text-base">
          {post.title}
        </span>
      </span>
      <ArrowRight aria-hidden className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  );
}
