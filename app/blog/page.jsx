import Image from "next/image";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import Blog from "@/models/Blog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Stories & Guides | EDYELL",
  description:
    "Riding advice, product guides, and stories from the EDYELL community.",
  openGraph: {
    title: "Stories & Guides | EDYELL",
    description:
      "Riding advice, product guides, and stories from the EDYELL community.",
    type: "website",
  },
};

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default async function BlogIndexPage() {
  await connectDB();
  const posts = await Blog.find({ status: "published" })
    .select(
      "title slug excerpt coverImage author category tags publishedAt createdAt",
    )
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();

  const featuredPost = posts[0];
  const remainingPosts = posts.slice(1);

  return (
    <main className="min-h-[65vh] bg-white text-[#161616]">
      <section className="border-b border-[#e8e8e8] bg-[#f5f4f1]">
        <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DA291C]">
            EDYELL Journal
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_300px] md:items-end">
            <h1 className="max-w-3xl font-serif text-5xl leading-[1.05] sm:text-6xl">
              Better rides start with good stories.
            </h1>
            <p className="max-w-sm text-sm leading-6 text-[#5f6266] md:justify-self-end">
              Ideas, guides, and field notes for the miles ahead.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        {!posts.length ? (
          <div className="border-y border-[#e7e7e7] py-16 text-center">
            <h2 className="font-serif text-3xl">
              The next story is on its way.
            </h2>
            <p className="mt-3 text-sm text-[#686868]">
              Check back soon for riding guides and EDYELL news.
            </p>
          </div>
        ) : (
          <>
            {featuredPost && (
              <article className="grid overflow-hidden border border-[#e5e5e5] md:grid-cols-2">
                <Link
                  href={`/blog/${featuredPost.slug}`}
                  className="group relative block aspect-[1.25] overflow-hidden bg-[#e7e7e5] md:aspect-auto md:min-h-[390px]"
                >
                  {featuredPost.coverImage ? (
                    <Image
                      src={featuredPost.coverImage}
                      alt={featuredPost.title}
                      fill
                      priority
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.025]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[#e5e4df] px-8 text-center font-serif text-3xl text-[#77736b]">
                      EDYELL Journal
                    </div>
                  )}
                </Link>
                <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DA291C]">
                    {featuredPost.category && (
                      <span>{featuredPost.category}</span>
                    )}
                    {featuredPost.category && <span aria-hidden="true">/</span>}
                    <time
                      dateTime={
                        featuredPost.publishedAt || featuredPost.createdAt
                      }
                    >
                      {formatDate(
                        featuredPost.publishedAt || featuredPost.createdAt,
                      )}
                    </time>
                  </div>
                  <h2 className="mt-5 font-serif text-3xl leading-tight sm:text-4xl">
                    {featuredPost.title}
                  </h2>
                  {featuredPost.excerpt && (
                    <p className="mt-4 max-w-xl text-sm leading-7 text-[#5f6266]">
                      {featuredPost.excerpt}
                    </p>
                  )}
                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="mt-7 inline-flex w-fit items-center border-b border-[#DA291C] pb-1 text-sm font-semibold hover:text-[#DA291C]"
                  >
                    Read the story{" "}
                    <span className="ml-2" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </div>
              </article>
            )}

            {remainingPosts.length > 0 && (
              <section className="mt-14">
                <div className="mb-6 flex items-end justify-between border-b border-[#e7e7e7] pb-4">
                  <h2 className="font-serif text-3xl">Latest stories</h2>
                  <span className="text-xs text-[#777]">
                    {posts.length} {posts.length === 1 ? "story" : "stories"}
                  </span>
                </div>
                <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {remainingPosts.map((post) => (
                    <article key={post._id}>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="group relative block aspect-[1.42] overflow-hidden bg-[#efefed]"
                      >
                        {post.coverImage ? (
                          <Image
                            src={post.coverImage}
                            alt={post.title}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover transition duration-500 group-hover:scale-[1.025]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center font-serif text-2xl text-[#77736b]">
                            EDYELL Journal
                          </div>
                        )}
                      </Link>
                      <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DA291C]">
                        {post.category && <span>{post.category}</span>}
                        {post.category && <span aria-hidden="true">/</span>}
                        <time dateTime={post.publishedAt || post.createdAt}>
                          {formatDate(post.publishedAt || post.createdAt)}
                        </time>
                      </div>
                      <h3 className="mt-2 font-serif text-2xl leading-tight">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="hover:text-[#DA291C]"
                        >
                          {post.title}
                        </Link>
                      </h3>
                      {post.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#686868]">
                          {post.excerpt}
                        </p>
                      )}
                      <Link
                        href={`/blog/${post.slug}`}
                        className="mt-4 inline-block text-xs font-semibold uppercase tracking-[0.08em] hover:text-[#DA291C]"
                      >
                        Read story <span aria-hidden="true">→</span>
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
