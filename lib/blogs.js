function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateBlogPost(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { error: "Invalid blog post data." };
  }

  const title = typeof data.title === "string" ? data.title.trim() : "";
  const slug = slugify(typeof data.slug === "string" && data.slug.trim() ? data.slug : title);
  const content = typeof data.content === "string" ? data.content.trim() : "";
  const status = data.status === "published" ? "published" : data.status === "draft" ? "draft" : "";
  const canonicalUrl = typeof data.canonicalUrl === "string" ? data.canonicalUrl.trim() : "";

  if (!title) return { error: "Enter a post title." };
  if (!slug) return { error: "Enter a valid URL slug." };
  if (!content) return { error: "Add the post content before saving." };
  if (!status) return { error: "Choose draft or published status." };
  if (canonicalUrl && !/^https?:\/\//i.test(canonicalUrl)) {
    return { error: "Canonical URL must start with http:// or https://." };
  }

  const tags = Array.isArray(data.tags)
    ? data.tags
    : typeof data.tags === "string"
      ? data.tags.split(",")
      : [];

  return {
    value: {
      title,
      slug,
      excerpt: typeof data.excerpt === "string" ? data.excerpt.trim() : "",
      content,
      coverImage: typeof data.coverImage === "string" ? data.coverImage.trim() : "",
      author: typeof data.author === "string" && data.author.trim() ? data.author.trim() : "EDYELL",
      category: typeof data.category === "string" ? data.category.trim() : "",
      tags: [...new Set(tags.map((tag) => String(tag).trim()).filter(Boolean))],
      status,
      metaTitle: typeof data.metaTitle === "string" ? data.metaTitle.trim() : "",
      metaDescription: typeof data.metaDescription === "string" ? data.metaDescription.trim() : "",
      metaKeywords: typeof data.metaKeywords === "string" ? data.metaKeywords.trim() : "",
      canonicalUrl,
    },
  };
}