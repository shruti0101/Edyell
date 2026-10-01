import Image from "next/image";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Blog from "@/models/Blog";

export const dynamic = "force-dynamic";

const getPublishedPost = cache(async (slug) => {
  await connectDB();
  return Blog.findOne({ slug, status: "published" }).lean();
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post)
    return {
      title: "Story not found | EDYELL",
      robots: { index: false, follow: false },
    };

  const title = post.metaTitle || post.title;
  const description =
    post.metaDescription ||
    post.excerpt ||
    "Read the latest story from EDYELL.";
  const keywords = post.metaKeywords
    ?.split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);

  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: post.canonicalUrl
      ? { canonical: post.canonicalUrl }
      : undefined,
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: post.publishedAt?.toISOString(),
      authors: post.author ? [post.author] : undefined,
      images: post.coverImage
        ? [{ url: post.coverImage, alt: post.title }]
        : undefined,
    },
    twitter: {
      card: post.coverImage ? "summary_large_image" : "summary",
      title,
      description,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}


function formatDate(value) {


  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  const paragraphs = post.content
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const date = post.publishedAt || post.createdAt;

  return (
    <main className="min-h-screen bg-white text-[#171717]">
      <article>
        <header className="mx-auto max-w-[900px] px-5 pb-8 pt-10 sm:px-8 sm:pt-16">
       
          <div className="mt-7 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DA291C]">
            {post.category && (
              <>
                <span>{post.category}</span>
                <span aria-hidden="true">/</span>
              </>
            )}
            <time dateTime={date}>{formatDate(date)}</time>
          </div>
          <h1 className="mt-4 font-serif text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-5 max-w-3xl text-base leading-7 text-[#626262] sm:text-lg">
              {post.excerpt}
            </p>
          )}
          <p className="mt-5 text-xs text-[#777]">
            Words by{" "}
            <span className="font-semibold text-[#252525]">
              {post.author || "EDYELL"}
            </span>
          </p>
        </header>

        {post.coverImage && (
          <div className="relative mx-auto aspect-[1.9] w-full max-w-[1440px] overflow-hidden bg-[#f0efec]">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              priority
              unoptimized
              sizes="100vw" 
              className="object-cover"
            />
          </div>
        )}

        <div className="mx-auto grid max-w-[1120px] gap-10 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,760px)_220px] lg:gap-16">
          <div className="space-y-6 font-serif text-lg leading-8 text-[#323232] sm:text-xl sm:leading-9">
            {paragraphs.map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
            ))}
          </div>
          <aside className="h-fit border-t border-[#dedede] pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#DA291C]">
              In this story
            </p>
            <p className="mt-3 text-sm font-semibold leading-6">{post.title}</p>
            {post.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#e1e1e1] px-2 py-1 text-[10px] text-[#666]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <Link
              href="/blog"
              className="mt-7 inline-block text-xs font-semibold uppercase tracking-[0.08em] hover:text-[#DA291C]"
            >
              ← All stories
            </Link>
          </aside>
        </div>
      </article>
    </main>
  );
}
