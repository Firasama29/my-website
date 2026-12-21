import BlogListingPage from "@/components/BlogListingPage";
import { getAllTags, findTagBySlug, slugifyTag } from "@/lib/tags";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllTags().map((tag) => ({ tag: slugifyTag(tag) }));
}

export async function generateMetadata(props: PageProps<"/blog/filter/[tag]">) {
  const { tag } = await props.params;
  const matchedTag = findTagBySlug(tag);
  if (!matchedTag) return {};

  return {
    title: `${matchedTag} | Blog | Firas Ahmed`,
    description: `Articles tagged "${matchedTag}" — Java, backend development, and software engineering.`,
  };
}

export default async function BlogFilterPage(props: PageProps<"/blog/filter/[tag]">) {
  const { tag } = await props.params;
  return <BlogListingPage activeTag={tag} page={1} />;
}
