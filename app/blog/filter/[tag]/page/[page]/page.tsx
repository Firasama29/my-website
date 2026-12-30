import { notFound } from "next/navigation";
import BlogListingPage from "@/components/BlogListingPage";
import { getFilterPageParams, parseExtraPage } from "@/lib/blogListing";
import { findTagBySlug } from "@/lib/tags";
import type { Metadata } from "next";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getFilterPageParams();
}

export async function generateMetadata(props: PageProps<"/blog/filter/[tag]/page/[page]">): Promise<Metadata> {
  const { tag, page } = await props.params;
  const matchedTag = findTagBySlug(tag);
  if (!matchedTag) return {};

  return {
    title: `${matchedTag} - Page ${page} | Blog | Firas Ahmed`,
    description: `Articles tagged "${matchedTag}" — Java, backend development, and software engineering.`,
  };
}

export default async function BlogFilterPageNumber(
  props: PageProps<"/blog/filter/[tag]/page/[page]">
) {
  const { tag, page } = await props.params;
  const pageNumber = parseExtraPage(page);
  if (!pageNumber) notFound();

  return <BlogListingPage activeTag={tag} page={pageNumber} />;
}
