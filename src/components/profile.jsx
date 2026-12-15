import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

const API = "https://field-notes-staging.up.railway.app/api/v1";

export default function Profile({ user, onLogout, onUpdateUser }) {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const avatar = user?.avatar || "https://i.pravatar.cc/150";
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingAvatar, setSavingAvatar] = useState(false);

  // FIX: Everything must use YOUR email only
  const myEmail = String(user?.email || "").trim().toLowerCase();
  const myId = String(user?._id || user?.id || "");
  const myPostsKey = `my_posts_${myEmail}`;
  const deletedKey = `deleted_posts_${myEmail}`;

  useEffect(() => {
    if (!user?.email) { setMyPosts([]); setLoading(false); return; }
    const getPosts = (key) => { try { const v = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };

    // Clean old global leak once
    localStorage.removeItem("deleted_posts");

    const loadMyPosts = async () => {
      setLoading(true);
      const deleted = getPosts(deletedKey).map(String);

      // 1. LOCAL: READ ONLY MY OWN KEY - no more reading all my_posts_*
      const localMine = getPosts(myPostsKey);

      try {
        // 2. API: Fetch from server so post show for any device
        const token = localStorage.getItem("token");
        const res = await fetch(`${API}/posts`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("fetch failed");
        const data = await res.json().catch(() => ({}));
        const serverPosts = Array.isArray(data) ? data : data.posts || data.data || [];

        // 3. Filter server posts to ONLY me - by email OR id
        const mineFromServer = (Array.isArray(serverPosts) ? serverPosts : []).filter((p) => {
          const authorEmail = String(p.author?.email || p.authorEmail || p.email || p.user?.email || "").trim().toLowerCase();
          const authorId = String(p.author?._id || p.author?.id || p.authorId || p.userId || p.user?._id || p.user?.id || "");
          return (authorEmail && authorEmail === myEmail) || (myId && authorId && authorId === myId);
        });

        // 4. Merge server + local, remove duplicates, remove deleted
        const combined = [...mineFromServer, ...localMine];
        const seen = new Set();
        const mine = combined.filter((p) => {
          const id = String(p._id || p.id);
          if (!id || seen.has(id)) return false;
          seen.add(id);
          if (deleted.includes(id)) return false;
          return true;
        });
        setMyPosts(mine);
      } catch {
        // If API fail, show only my local
        const mine = localMine.filter((p) => !deleted.includes(String(p._id || p.id)));
        setMyPosts(mine);
      } finally {
        setLoading(false);
      }
    };

    loadMyPosts();
  }, [user?.email, myEmail, myId]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onload = () => {
      const newAvatar = reader.result;
      setSavingAvatar(true);
      const updatedUser = { ...user, avatar: newAvatar };
      localStorage.setItem(`avatar_${user.email}`, newAvatar);
      // Also keep blog_user in sync so avatar no disappear after refresh
      try {
        const stored = JSON.parse(localStorage.getItem("blog_user") || "null");
        if (stored) localStorage.setItem("blog_user", JSON.stringify({ ...stored, avatar: newAvatar }));
      } catch {}
      if (onUpdateUser) onUpdateUser(updatedUser);
      setSavingAvatar(false);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleLogout = () => { if (onLogout) onLogout(); navigate("/signin"); };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    const idStr = String(id);

    // FIX: deleted list now per-user, not global
    const deleted = JSON.parse(localStorage.getItem(deletedKey) || "[]");
    if (!deleted.map(String).includes(idStr)) localStorage.setItem(deletedKey, JSON.stringify([...deleted, idStr]));

    // FIX: Remove from MY OWN local storage only
    const mine = JSON.parse(localStorage.getItem(myPostsKey) || "[]");
    localStorage.setItem(myPostsKey, JSON.stringify(mine.filter((p) => String(p._id || p.id) !== idStr)));

    // FIX: Delete from API too, so e delete for all devices
    try {
      const token = localStorage.getItem("token");
      if (token && !idStr.startsWith("local-")) {
        await fetch(`${API}/posts/${idStr}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch {}

    setMyPosts((prev) => prev.filter((p) => String(p._id || p.id) !== idStr));
  };

  return (
    <div className="min-h-screen bg-[#e8eaee] p-4 sm:p-5 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:shadow-lg transition-shadow duration-300">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="relative shrink-0 group">
              <img src={avatar} className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover group-hover:ring-4 group-hover:ring-blue-100 transition-all" alt="" />
              <button onClick={() => fileRef.current?.click()} className="absolute -bottom-1 -right-1 bg-black text-white w-6 h-6 rounded-full text-[11px] flex items-center justify-center shadow hover:bg-blue-600 hover:scale-110 transition-all">✏️</button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl font-bold truncate">{user?.name}</h1>
              <p className="text-sm text-gray-500 break-all">{user?.email}</p>
              <button onClick={() => fileRef.current?.click()} className="text-xs text-blue-600 font-semibold underline mt-1 hover:text-blue-800">{savingAvatar ? "Saving..." : "Change picture"}</button>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto shrink-0">
            <Link to="/create" className="bg-black text-white px-4 py-2.5 rounded-full text-sm font-semibold text-center flex-1 sm:flex-none whitespace-nowrap hover:bg-blue-600 hover:scale-105 transition-all duration-300">+ New Post</Link>
            <button onClick={handleLogout} className="bg-red-50 text-red-600 px-4 py-2.5 rounded-full text-sm font-semibold flex-1 sm:flex-none whitespace-nowrap hover:bg-red-600 hover:text-white transition-all duration-300">Logout</button>
          </div>
        </div>
        <h2 className="font-bold text-lg mt-8 mb-4">My Posts ({myPosts.length})</h2>
        {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{[1,2,3].map(i => <div key={i} className="bg-gray-100 h-56 rounded-2xl animate-pulse"></div>)}</div>
        : myPosts.length === 0 ? <p className="text-gray-500 text-center mt-10">No posts yet. <Link to="/create" className="underline font-bold text-black hover:text-blue-600">Create one</Link></p>
        : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {myPosts.map((post) => (
            <div key={post._id || post.id} onClick={() => navigate(`/post/${post._id || post.id}`)} className="group bg-white rounded-2xl overflow-hidden shadow hover:shadow-[0_20px_50px_rgba(37,99,235,0.25)] hover:-translate-y-2 hover:scale-[1.02] transition-all duration-500 cursor-pointer border border-gray-100 hover:border-blue-200">
              {post.image && <div className="overflow-hidden"><img src={post.image} className="w-full h-40 object-cover transition-transform duration-700 group-hover:scale-110 group-hover:rotate-1" alt="" /></div>}
              <div className="p-4">
                <h3 className="font-bold leading-snug group-hover:text-blue-700 transition-colors">{post.title}</h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-3">{post.description || post.content}</p>
                <p className="text-xs text-gray-400 mt-2">{post.tags?.join(", ")}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-blue-600 text-xs font-semibold flex items-center gap-1">View <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span></span>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(post._id || post.id); }} className="text-red-500 text-xs font-semibold px-2 py-1 rounded-full hover:bg-red-50">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
}