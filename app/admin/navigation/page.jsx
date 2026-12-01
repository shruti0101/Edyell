"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";

export default function NavigationPage() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const loadLinks = async () => {
      try {
        const response = await fetch("/api/navigation?manage=true", {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load navigation links.");
        }
        if (active) setLinks(data.links);
      } catch (error) {
        if (active) toast.error(error.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadLinks();
    return () => {
      active = false;
    };
  }, []);

  const updateLink = (index, field, value) => {
    setLinks((current) =>
      current.map((link, linkIndex) =>
        linkIndex === index ? { ...link, [field]: value } : link,
      ),
    );
  };

  const saveLinks = async () => {
    const invalidLink = links.find(
      (link) => !link.label.trim() || !link.href.trim(),
    );
    if (invalidLink) {
      toast.error("Enter a label and page path for every link.");
      return;
    }

    setSaving(true);
    const toastId = toast.loading("Saving navigation links...");
    try {
      const response = await fetch("/api/navigation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ links }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save navigation links.");
      }
      setLinks(data.links);
      toast.success("Navigation links saved.", { id: toastId });
    } catch (error) {
      toast.error(error.message, { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-black">Navbar Links</h1>
          <p className="mt-1 text-sm text-[#777]">
            Manage the page links shown next to your product categories.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setLinks((current) => [
              ...current,
              { label: "", href: "", enabled: true },
            ])
          }
          disabled={links.length >= 30 || loading}
          className="flex items-center gap-2 bg-[#DA291C] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#bd2117] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          Add Link
        </button>
      </div>

      <section className="rounded-md border border-[#e5e5e5] bg-white">
        <div className="border-b border-[#eee] px-5 py-4">
          <h2 className="font-semibold">Page links</h2>
          <p className="mt-1 text-xs text-[#888]">
            Use an internal path such as /about-us. Links appear in the order
            listed here.
          </p>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-[#888]">
            Loading navigation links...
          </p>
        ) : links.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#888]">
            No page links yet. Add one to show it in the navbar.
          </p>
        ) : (
          <div className="divide-y divide-[#eee]">
            {links.map((link, index) => (
              <div
                key={`${link.href}-${index}`}
                className="grid gap-4 px-5 py-5 md:grid-cols-[1fr_1fr_auto_auto] md:items-end"
              >
                <label className="block text-xs font-medium text-[#555]">
                  Link label
                  <input
                    value={link.label}
                    onChange={(event) =>
                      updateLink(index, "label", event.target.value)
                    }
                    maxLength={60}
                    placeholder="About Us"
                    className="mt-2 h-10 w-full border border-[#ddd] px-3 text-sm text-black outline-none focus:border-[#DA291C]"
                  />
                </label>
                <label className="block text-xs font-medium text-[#555]">
                  Page path
                  <input
                    value={link.href}
                    onChange={(event) =>
                      updateLink(index, "href", event.target.value)
                    }
                    maxLength={200}
                    placeholder="/about-us"
                    className="mt-2 h-10 w-full border border-[#ddd] px-3 text-sm text-black outline-none focus:border-[#DA291C]"
                  />
                </label>
                <label className="flex h-10 items-center gap-2 text-sm text-[#555]">
                  <input
                    type="checkbox"
                    checked={link.enabled}
                    onChange={(event) =>
                      updateLink(index, "enabled", event.target.checked)
                    }
                    className="h-4 w-4 accent-[#DA291C]"
                  />
                  Visible
                </label>
                <button
                  type="button"
                  aria-label={`Remove ${link.label || "navigation link"}`}
                  onClick={() =>
                    setLinks((current) =>
                      current.filter((_, linkIndex) => linkIndex !== index),
                    )
                  }
                  className="flex h-10 w-10 items-center justify-center border border-red-100 text-[#DA291C] transition hover:bg-red-50"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {!loading && (
          <div className="flex justify-end border-t border-[#eee] px-5 py-4">
            <button
              type="button"
              onClick={saveLinks}
              disabled={saving}
              className="bg-[#DA291C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#bd2117] disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Links"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
