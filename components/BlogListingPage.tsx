import { notFound } from "next/navigation";
import BlogList from "@/components/BlogList";
import BlogPagination from "@/components/BlogPagination";
import { getBlogListing } from "@/lib/blogListing";

interface BlogListingPageProps {
  /** Tag slug (e.g. "design-patterns"); omit for the unfiltered listing. */
  activeTag?: string;
  page: number;
}

export default function BlogListingPage({ activeTag, page }: BlogListingPageProps) {
  const listing = getBlogListing(activeTag, page);
  if (!listing) notFound();

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-bold text-slate-800 dark:text-slate-100 mb-2">Blog</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-10">
        Thoughts on Java, backend engineering, and software development.
      </p>
      <BlogList
        posts={listing.posts}
        tags={listing.tags}
        tagCounts={listing.tagCounts}
        activeTag={activeTag}
      />
      <BlogPagination currentPage={page} totalPages={listing.totalPages} activeTag={activeTag} />
    </div>
  );
}
