import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function BlogCard({ post, onDelete }) {
  const data = post || { _id: 1, image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800", category: "Coding", title: "How to Build a Blog Card in React", excerpt: "Learn how to create a reusable blog card.", author: "John Doe", avatar: "https://i.pravatar.cc/100?img=12", date: "Dec 8, 2026", readTime: "5 min read", likes: 128 };
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState(data.likes || 0);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleLike = () => { setLiked((p) => !p); setLikes((prev) => prev + (liked ? -1 : 1)); };
  const handleShare = async () => {
    try { await navigator.clipboard.writeText(`${window.location.origin}/post/${data._id}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  const goToDetail = () => navigate(`/post/${data._id}`);

  return (
    <article onClick={goToDetail} className="group bg-white rounded-2xl overflow-hidden cursor-pointer border border-gray-100 shadow-md transition-all duration-500 ease-out hover:-translate-y-2 hover:scale-[1.02] hover:shadow-[0_20px_50px_rgba(0,0,0,0.35)] hover:border-zinc-900 hover:bg-zinc-50">
      <div className="relative h-48 overflow-hidden">
        <img src={data.image} alt={data.title} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-1" />
        <div className="absolute inset-0 `bg-gradient-to-t` from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <span className="absolute top-3 left-3 bg-zinc-900 text-white text-xs font-semibold px-3 py-1 rounded-full shadow group-hover:bg-white group-hover:text-zinc-900 transition-colors duration-300">{data.category}</span>
        <button onClick={(e) => { e.stopPropagation(); setSaved(!saved); }} className="absolute top-3 right-3 bg-white/90 p-2 rounded-full hover:bg-white hover:scale-110 transition-transform text-lg">{saved ? "🔖" : "🏷️"}</button>
      </div>
      <div className="p-5">
        <h2 className="text-xl font-bold text-gray-900 leading-snug group-hover:text-zinc-900 transition-colors duration-300">{data.title}</h2>
        <p className={`text-gray-600 text-sm mt-2 ${expanded ? "" : "line-clamp-3"}`}>{data.excerpt}</p>
        <button onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }} className="text-zinc-900 text-xs font-semibold mt-1 hover:underline">{expanded ? "Show less" : "Read more"}</button>
        <div className="flex items-center gap-3 mt-4">
          <img src={data.avatar} alt={data.author} className="w-9 h-9 rounded-full object-cover group-hover:ring-2 group-hover:ring-zinc-900 transition-all" />
          <div className="flex-1"><p className="text-sm font-semibold text-gray-900">{data.author}</p><p className="text-xs text-gray-500">{data.date} • {data.readTime || "5 min read"}</p></div>
          {saved && <span className="text-xs bg-zinc-100 text-zinc-800 px-2 py-1 rounded-full">Saved</span>}
        </div>
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
          <button onClick={(e) => { e.stopPropagation(); toggleLike(); }} className={`flex items-center gap-1.5 text-sm font-medium transition-transform active:scale-125 ${liked ? "text-red-500" : "text-gray-600 hover:text-red-500"}`}>{liked ? "❤️" : "🤍"} {likes}</button>
          <div className="flex gap-1">
            <button onClick={(e) => { e.stopPropagation(); handleShare(); }} className="text-sm font-medium text-gray-600 hover:text-black px-2 py-1">{copied ? "✅ Copied!" : "🔗 Share"}</button>
            <button onClick={(e) => { e.stopPropagation(); goToDetail(); }} className="text-sm font-semibold text-zinc-900 hover:text-black px-2 py-1 flex items-center gap-1">Read More <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span></button>
            {onDelete && <button onClick={(e) => { e.stopPropagation(); onDelete(data._id); }} className="text-sm px-2 py-1 text-red-500 hover:text-red-700">🗑️</button>}
          </div>
        </div>
      </div>
    </article>
  );
}