"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ImagePlus, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

const emptyPost = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  author: "EDYELL",
  category: "",
  tags: "",
  status: "draft",
  metaTitle: "",
  metaDescription: "",
  metaKeywords: "",
  canonicalUrl: "",
};

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function Field({ label, value, onChange, placeholder, type = "text", hint }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[#333]">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full border border-[#d9dce1] bg-white px-3 text-sm outline-none transition focus:border-[#DA291C]"
      />
      {hint && <span className="mt-1 block text-[11px] text-[#858b95]">{hint}</span>}
    </label>
  );
}

function TextField({ label, value, onChange, placeholder, rows = 4, hint }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[#333]">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-y border border-[#d9dce1] bg-white p-3 text-sm leading-6 outline-none transition focus:border-[#DA291C]"
      />
      {hint && <span className="mt-1 block text-[11px] text-[#858b95]">{hint}</span>}
    </label>
  );
}

function Section({ title, description, children }) {
  return (
    <section className="border border-[#e1e4e8] bg-white">
      <div className="border-b border-[#eceef1] px-5 py-4">
        <h2 className="text-sm font-semibold text-[#17191d]">{title}</h2>
        {description && <p className="mt-1 text-xs text-[#747b86]">{description}</p>}
      </div>
      <div className="space-y-5 p-5">{children}</div>
    </section>
  );
}

function formatDate(value) {
  if (!value) return "Not published";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

export default function BlogsAdminPage() {
  const [posts, setPosts] = useState([]);
  const [post, setPost] = useState(emptyPost);
  const [editingId, setEditingId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadPosts();
  }, []);

  async function loadPosts() {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/blogs", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load blog posts.");
      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch (error) {
      toast.error(error.message || "Unable to load blog posts.");
    } finally {
      setLoading(false);
    }
  }

  function updatePost(field, value) {
    setPost((current) => ({ ...current, [field]: value }));
  }

  function updateTitle(value) {
    setPost((current) => ({
      ...current,
      title: value,
      ...(!slugTouched && !editingId ? { slug: slugify(value) } : {}),
    }));
  }

  function openNewPost() {
    setPost(emptyPost);
    setEditingId(null);
    setSlugTouched(false);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openEditPost(item) {
    setPost({
      ...emptyPost,
      ...item,
      tags: Array.isArray(item.tags) ? item.tags.join(", ") : "",
    });
    setEditingId(item._id);
    setSlugTouched(true);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setPost(emptyPost);
    setEditingId(null);
    setSlugTouched(false);
    setShowForm(false);
  }

  async function uploadCover(file) {
    if (!file) return;
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("files", file);
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok || !data.success || !data.urls?.[0]) {
        throw new Error(data.message || "Image upload failed.");
      }
      updatePost("coverImage", data.urls[0]);
      toast.success("Cover image uploaded.");
    } catch (error) {
      toast.error(error.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function savePost() {
    if (!post.title.trim()) return toast.error("Enter a post title.");
    if (!post.content.trim()) return toast.error("Add the post content before saving.");

    try {
      setSaving(true);
      const response = await fetch(editingId ? `/api/admin/blogs/${editingId}` : "/api/admin/blogs", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...post, tags: post.tags.split(",").map((tag) => tag.trim()).filter(Boolean) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to save this post.");
      toast.success(editingId ? "Blog post updated." : "Blog post created.");
      closeForm();
      await loadPosts();
    } catch (error) {
      toast.error(error.message || "Unable to save this post.");
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(id) {
    if (!window.confirm("Delete this blog post? This cannot be undone.")) return;
    try {
      const response = await fetch(`/api/admin/blogs/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to delete this post.");
      setPosts((current) => current.filter((item) => item._id !== id));
      if (editingId === id) closeForm();
      toast.success("Blog post deleted.");
    } catch (error) {
      toast.error(error.message || "Unable to delete this post.");
    }
  }

  const filteredPosts = posts.filter((item) =>
    `${item.title} ${item.slug} ${item.category || ""}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#f5f6f8] px-4 py-7 text-[#17191d] sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1440px]">
        <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#dfe2e7] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DA291C]">Content management</p>
            <h1 className="mt-2 text-3xl font-semibold">Blogs &amp; Stories</h1>
            <p className="mt-2 text-sm text-[#69707c]">Create, publish, and optimize your editorial content.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/blog" className="inline-flex h-10 items-center gap-2 border border-[#d9dce1] bg-white px-4 text-sm font-medium hover:border-black">
              View blog <ArrowUpRight size={15} />
            </Link>
            <button type="button" onClick={openNewPost} className="inline-flex h-10 items-center gap-2 bg-[#DA291C] px-4 text-sm font-medium text-white hover:bg-[#b91f15]">
              <Plus size={16} /> New post
            </button>
          </div>
        </header>

        {showForm && (
          <div className="mb-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">{editingId ? "Edit post" : "Create a post"}</h2>
                <p className="mt-1 text-xs text-[#747b86]">Write the article, set its visibility, then tune its search preview.</p>
              </div>
              <button type="button" onClick={closeForm} aria-label="Close editor" className="flex h-9 w-9 items-center justify-center border border-[#d9dce1] bg-white hover:border-black">
                <X size={17} />
              </button>
            </div>

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
              <div className="space-y-5">
                <Section title="Post content" description="The slug becomes the public URL for this story.">
                  <Field label="Title *" value={post.title} onChange={updateTitle} placeholder="A guide to safer, smarter rides" />
                  <Field label="URL slug *" value={post.slug} onChange={(value) => { setSlugTouched(true); updatePost("slug", slugify(value)); }} placeholder="safer-smarter-rides" hint={`/blog/${post.slug || "your-post-slug"}`} />
                  <TextField label="Excerpt" value={post.excerpt} onChange={(value) => updatePost("excerpt", value)} placeholder="A short introduction shown on the blog listing and in search previews." rows={3} />
                  <TextField label="Article body *" value={post.content} onChange={(value) => updatePost("content", value)} placeholder="Write your article here. Separate paragraphs with a blank line." rows={16} hint="Plain text is displayed as paragraphs. Keep headings and paragraph breaks on separate lines." />
                </Section>

                <Section title="Cover image" description="Use a landscape image for the article header and listing card.">
                  <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center border border-dashed border-[#c9cdd3] bg-[#fafafa] px-5 py-6 text-center transition hover:border-[#DA291C]">
                    <ImagePlus size={24} className="text-[#747b86]" />
                    <span className="mt-2 text-sm font-medium">{uploading ? "Uploading image..." : "Upload cover image"}</span>
                    <span className="mt-1 text-xs text-[#858b95]">PNG, JPG, or WEBP</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" disabled={uploading} onChange={(event) => { uploadCover(event.target.files?.[0]); event.target.value = ""; }} />
                  </label>
                  <Field label="Or use an image URL" value={post.coverImage} onChange={(value) => updatePost("coverImage", value)} placeholder="https://..." />
                  {post.coverImage && <Image src={post.coverImage} alt="Blog cover preview" width={1200} height={800} unoptimized className="max-h-72 w-full object-cover" />}
                </Section>

                <Section title="Search engine settings" description="Custom metadata overrides the defaults generated from your title and excerpt.">
                  <Field label="Meta title" value={post.metaTitle} onChange={(value) => updatePost("metaTitle", value)} placeholder={post.title || "Search result title"} hint={`${post.metaTitle.length} characters`} />
                  <TextField label="Meta description" value={post.metaDescription} onChange={(value) => updatePost("metaDescription", value)} placeholder={post.excerpt || "A concise summary for search results."} rows={3} hint={`${post.metaDescription.length} characters`} />
                  <Field label="Meta keywords" value={post.metaKeywords} onChange={(value) => updatePost("metaKeywords", value)} placeholder="motorcycle intercom, riding tips" hint="Separate keywords with commas." />
                  <Field label="Canonical URL" value={post.canonicalUrl} onChange={(value) => updatePost("canonicalUrl", value)} placeholder="https://edyell.com/blog/article-slug" hint="Optional. Must be a complete http:// or https:// URL." />
                  <div className="border border-[#e6e8eb] bg-[#fafafa] p-4">
                    <p className="text-xs font-semibold text-[#41464e]">Search preview</p>
                    <p className="mt-2 truncate text-base text-[#1a0dab]">{post.metaTitle || post.title || "Your post title"}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#4d5156]">{post.metaDescription || post.excerpt || "Your post description will appear here."}</p>
                    <p className="mt-1 truncate text-xs text-[#188038]">edyell.com/blog/{post.slug || "your-post-slug"}</p>
                  </div>
                </Section>
              </div>

              <div className="space-y-5 xl:sticky xl:top-6">
                <Section title="Publish">
                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold text-[#333]">Visibility</span>
                    <select value={post.status} onChange={(event) => updatePost("status", event.target.value)} className="h-11 w-full border border-[#d9dce1] bg-white px-3 text-sm outline-none focus:border-[#DA291C]">
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                  <button type="button" onClick={savePost} disabled={saving || uploading} className="h-11 w-full bg-[#DA291C] text-sm font-semibold text-white hover:bg-[#b91f15] disabled:opacity-50">
                    {saving ? "Saving..." : editingId ? "Save changes" : post.status === "published" ? "Publish post" : "Save draft"}
                  </button>
                  <button type="button" onClick={closeForm} className="h-10 w-full border border-[#d9dce1] bg-white text-sm hover:border-black">Cancel</button>
                </Section>

                <Section title="Post details">
                  <Field label="Author" value={post.author} onChange={(value) => updatePost("author", value)} placeholder="EDYELL" />
                  <Field label="Category" value={post.category} onChange={(value) => updatePost("category", value)} placeholder="Riding guides" />
                  <Field label="Tags" value={post.tags} onChange={(value) => updatePost("tags", value)} placeholder="safety, touring, intercom" hint="Separate tags with commas." />
                </Section>
              </div>
            </div>
          </div>
        )}

        <section className="border border-[#e1e4e8] bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-[#eceef1] px-5 py-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-base font-semibold">All posts</h2>
              <p className="mt-1 text-xs text-[#747b86]">{posts.length} {posts.length === 1 ? "post" : "posts"}</p>
            </div>
            <label className="flex h-10 w-full items-center gap-2 border border-[#d9dce1] px-3 focus-within:border-[#DA291C] md:max-w-xs">
              <Search size={16} className="shrink-0 text-[#858b95]" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search posts" className="h-full min-w-0 flex-1 text-sm outline-none" />
            </label>
          </div>

          {loading ? (
            <p className="p-10 text-center text-sm text-[#747b86]">Loading posts...</p>
          ) : filteredPosts.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <p className="text-sm font-semibold">{search ? "No matching posts" : "No posts yet"}</p>
              <p className="mt-1 text-xs text-[#747b86]">{search ? "Try another title, slug, or category." : "Create your first story to start building the blog."}</p>
              {!search && <button type="button" onClick={openNewPost} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#DA291C]"><Plus size={15} /> Create a post</button>}
            </div>
          ) : (
            <div className="divide-y divide-[#eceef1]">
              {filteredPosts.map((item) => (
                <article key={item._id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center">
                  <div className="h-16 w-24 shrink-0 overflow-hidden bg-[#f0f1f2]">
                    {item.coverImage ? <Image src={item.coverImage} alt="" width={240} height={160} unoptimized className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-[#858b95]">No image</div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold">{item.title}</h3>
                      <span className={`px-2 py-1 text-[10px] font-semibold uppercase ${item.status === "published" ? "bg-green-50 text-green-700" : "bg-[#f0f1f2] text-[#606773]"}`}>{item.status}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[#747b86]">/blog/{item.slug} {item.category ? `· ${item.category}` : ""}</p>
                    <p className="mt-1 text-xs text-[#858b95]">{item.status === "published" ? `Published ${formatDate(item.publishedAt)}` : `Updated ${formatDate(item.updatedAt)}`}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {item.status === "published" && <Link href={`/blog/${item.slug}`} target="_blank" aria-label={`View ${item.title}`} className="flex h-9 w-9 items-center justify-center border border-[#d9dce1] hover:border-black"><ArrowUpRight size={15} /></Link>}
                    <button type="button" onClick={() => openEditPost(item)} aria-label={`Edit ${item.title}`} className="flex h-9 w-9 items-center justify-center border border-[#d9dce1] hover:border-black"><Pencil size={15} /></button>
                    <button type="button" onClick={() => deletePost(item._id)} aria-label={`Delete ${item.title}`} className="flex h-9 w-9 items-center justify-center border border-red-100 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white"><Trash2 size={15} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        
      </div>
    </div>
  );
}