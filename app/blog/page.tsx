import BlogListingPage from "@/components/BlogListingPage";

export const metadata = {
  title: "Blog | Firas Ahmed",
  description: "Articles on Java, backend development, and software engineering.",
};

export default function BlogPage() {
  return <BlogListingPage page={1} />;
}
