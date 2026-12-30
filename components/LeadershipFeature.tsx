"use client";

import LinkedInLibrary, { type LinkedInPost } from "@/components/LinkedInLibrary";
import LeadershipCard from "@/components/LeadershipCard";
import type { Story } from "@/components/StoryCard";

export default function LeadershipFeature({ entries, posts }: { entries: Story[]; posts: LinkedInPost[] }) {
  return <>
    <div className="mx-auto mt-12 max-w-[1240px] space-y-6 md:space-y-8">
      {entries.length ? entries.map((item, index) => <LeadershipCard key={item.id} item={item} index={index}/>) : <div className="grid min-h-[280px] place-items-center rounded-[30px] border border-dashed border-white/25 bg-white/[.025] p-8 text-center text-base text-white/75 sm:rounded-[40px] sm:text-lg">Published leadership entries will appear here as cards.</div>}
    </div>
    <LinkedInLibrary posts={posts}/>
  </>;
}
