import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

export default function BlogDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState(0);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        let res = await fetch(`https://field-notes-staging.up.railway.app/api/v1/posts/${id}`);
        let data = await res.json().catch(() => ({}));
        let found = data.post || data.data || data;
        if (!res.ok || !found?.title) {
          res = await fetch("https://field-notes-staging.up.railway.app/api/v1/posts");
          data = await res.json().catch(() => ({}));
          const all = data.posts || data.data || data || [];
          found = all.find((p) => String(p._id || p.id) === String(id));
        }
        if (!found?.title) {
          Object.keys(localStorage).forEach((key) => {
            if (key.startsWith("my_posts_")) {
              try {
                const local = JSON.parse(localStorage.getItem(key) || "[]");
                const match = local.find((p) => String(p._id || p.id) === String(id));
                if (match) found = match;
              } catch {}
            }
          });
        }
        setPost(found?.title ? found : null);
        setLikes(found?.likes || 0);
      } catch { setPost(null); } finally { setLoading(false); }
    };
    fetchPost();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    const token = localStorage.getItem("token");
    try { await fetch(`https://field-notes-staging.up.railway.app/api/v1/posts/${id}`, { method: "DELETE", headers: { Authorization: "Bearer " + token } }); } catch {}
    const deleted = JSON.parse(localStorage.getItem("deleted_posts") || "[]");
    if (!deleted.map(String).includes(String(id))) localStorage.setItem("deleted_posts", JSON.stringify([...deleted, String(id)]));
    navigate("/");
  };

  const handleShare = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#e8eaee]"><p className="animate-pulse font-semibold">Loading post...</p></div>;
  if (!post) return <p className="text-center mt-20">Post not found. <Link to="/" className="underline font-bold">Back Home</Link></p>;

  const authorName = post.author?.name || post.author || "Unknown";
  const authorAvatar = post.author?.avatar || post.avatar || "https://i.pravatar.cc/100?img=12";
  const isMine = user && (post.author?._id === user._id || post.author?.email === user.email || post.author === user.name || post.author === user.email);

  return (
    <div className="min-h-screen bg-[#e8eaee] font-sans">
      <div className="fixed top-0 left-0 h-1 bg-blue-600 z-60 transition-all duration-100" style={{ width: `${progress}%` }}></div>
      <div className="mx-auto w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-6 max-w-full md:max-w-3xl lg:max-w-4xl xl:max-w-5xl">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => navigate(-1)} className="text-sm font-semibold bg-white px-4 py-2 rounded-full shadow hover:bg-blue-600 hover:text-white hover:-translate-x-1 transition-all duration-300">← Back</button>
          <Link to="/" className="text-sm font-semibold hover:text-blue-600">Home</Link>
        </div>
        <article className="bg-white rounded-2xl overflow-hidden shadow-xl group">
          {post.image && <div className="overflow-hidden"><img src={post.image} alt={post.title} className="w-full h-56 sm:h-72 lg:h-96 object-cover transition-transform duration-700 group-hover:scale-105" /></div>}
          <div className="p-5 sm:p-8 lg:p-10">
            <div className="flex flex-wrap gap-2">
              <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">{post.category || post.tags?.[0] || "Blog"}</span>
              {post.tags?.map((t) => <span key={t} className="bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full">#{t}</span>)}
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight mt-4">{post.title}</h1>
            <div className="flex items-center gap-3 mt-5 pb-5 border-b">
              <img src={authorAvatar} alt="" className="w-10 h-10 rounded-full object-cover" />
              <div className="flex-1"><p className="text-sm font-semibold">{authorName}</p><p className="text-xs text-gray-500">{post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""} • {post.readTime || "5 min read"}</p></div>
              {isMine && <button onClick={handleDelete} className="text-red-500 text-sm font-semibold hover:bg-red-50 px-3 py-1 rounded-full">Delete</button>}
            </div>
            <p className="text-gray-800 text-base sm:text-lg leading-relaxed whitespace-pre-wrap mt-6">{post.content || post.description}</p>
            <div className="flex items-center gap-3 mt-8 pt-5 border-t flex-wrap">
              <button onClick={() => { setLiked((p) => !p); setLikes((prev) => prev + (liked ? -1 : 1)); }} className={`px-4 py-2 rounded-full text-sm font-semibold transition-all active:scale-110 hover:scale-105 ${liked ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-500"}`}>{liked ? "❤️" : "🤍"} {likes}</button>
              <button onClick={() => setSaved(!saved)} className="px-4 py-2 rounded-full text-sm font-semibold bg-gray-100 hover:bg-yellow-100 hover:scale-105 transition-all">{saved ? "🔖 Saved" : "🏷️ Save"}</button>
              <button onClick={handleShare} className="px-4 py-2 rounded-full text-sm font-semibold bg-gray-100 hover:bg-blue-100 hover:scale-105 transition-all">{copied ? "✅ Copied!" : "🔗 Share"}</button>
            </div>
          </div>
        </article>
        <div className="text-center mt-6"><Link to="/" className="text-sm underline text-gray-500 hover:text-blue-600">← Back to Home</Link></div>
      </div>
    </div>
  );
}