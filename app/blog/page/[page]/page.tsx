import { notFound } from "next/navigation";
import BlogListingPage from "@/components/BlogListingPage";
import { getAllPosts } from "@/lib/posts";
import { getExtraPageNumbers, parseExtraPage } from "@/lib/blogListing";
import type { Metadata } from "next";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getExtraPageNumbers(getAllPosts().length).map((page) => ({ page: String(page) }));
}

export async function generateMetadata(props: PageProps<"/blog/page/[page]">): Promise<Metadata> {
  const { page } = await props.params;
  return {
    title: `Blog - Page ${page} | Firas Ahmed`,
    description: "Articles on Java, backend development, and software engineering.",
  };
}

export default async function BlogPageNumber(props: PageProps<"/blog/page/[page]">) {
  const { page } = await props.params;
  const pageNumber = parseExtraPage(page);
  if (!pageNumber) notFound();

  return <BlogListingPage page={pageNumber} />;
}
