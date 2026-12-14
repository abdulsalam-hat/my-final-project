import { useState } from "react";
import { Link } from "react-router-dom";
import BlogCard from "./blogcard";

export default function Navbar({ posts: apiPosts }) {
  const tags = ["All", "Technology", "Design", "Productivity", "Tutorial", "Lifestyle"];
  const [activeTag, setActiveTag] = useState("All");
  const allPosts = apiPosts || [];
  const normalize = (s) => String(s || "").toLowerCase().trim();

  const filteredPosts = activeTag === "All" ? allPosts : allPosts.filter((p) => {
    const tag = normalize(activeTag);
    const category = normalize(p.category);
    const tagsList = (p.tags || []).map(normalize);
    const title = normalize(p.title);
    const description = normalize(p.description || p.content);
    return category === tag || category.includes(tag) || tagsList.includes(tag) || tagsList.some((t) => t.includes(tag) || tag.includes(t)) || title.includes(tag) || description.includes(tag);
  });

  return (
    <div className="w-full">
      <h2 className="text-center font-bold text-[16px] mt-2">Browse by Tags</h2>
      <div className="flex gap-2 mt-3 overflow-x-auto pb-2 lg:flex-wrap lg:justify-center">
        {tags.map((tag) => (
          <button key={tag} onClick={() => setActiveTag(tag)} className={`px-4 py-1.5 rounded-full whitespace-nowrap text-[12px] font-semibold transition-all duration-300 hover:scale-105 active:scale-95 ${activeTag === tag ? "bg-zinc-900 text-white shadow-md scale-105" : "bg-[#f1f2f4] text-gray-700 hover:bg-zinc-900 hover:text-white hover:shadow-[0_8px_20px_rgba(0,0,0,0.35)]"}`}>
            {tag} {activeTag === tag ? `(${filteredPosts.length})` : ""}
          </button>
        ))}
      </div>
      <div className="grid mt-4 gap-4 sm:gap-5 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPosts.map((post) => (
          <BlogCard key={post._id || post.id} post={{ _id: post._id || post.id, image: post.image, category: post.category || post.tags?.[0] || "Technology", title: post.title, excerpt: post.description || post.content, author: post.author?.name || post.author || "You", avatar: post.author?.avatar || "https://i.pravatar.cc/100?img=12", date: post.createdAt ? new Date(post.createdAt).toLocaleDateString() : "", readTime: post.readTime || "5 min read", likes: post.likes || 0, tags: post.tags || [] }} />
        ))}
      </div>
      {filteredPosts.length === 0 && <p className="text-center text-gray-500 text-[13px] mt-4">No posts in {activeTag} yet. <Link to="/create" className="text-black font-bold underline hover:text-zinc-700">Create one</Link></p>}
    </div>
  );
}