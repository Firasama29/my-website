import BlogListingPage from "@/components/BlogListingPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog | Firas Ahmed",
  description: "Articles on Java, backend development, and software engineering.",
};

export default function BlogPage() {
  return <BlogListingPage page={1} />;
}
