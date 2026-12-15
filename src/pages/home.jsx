import { useState, useEffect } from "react";
import Navbar from "../components/navbar";
import Content from "../components/content";

const API = "https://field-notes-staging.up.railway.app/api/v1";

export default function Home({ user, onLogout }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // FIX: Only YOUR email for local + deleted
  const myEmail = String(user?.email || "").trim().toLowerCase();
  const myPostsKey = `my_posts_${myEmail}`;
  const deletedKey = `deleted_posts_${myEmail}`;

  useEffect(() => {
    const getLocal = (key) => {
      try {
        const v = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(v) ? v : [];
      } catch { return []; }
    };

    const loadLocal = () => {
      // FIX: For Home, local fallback na ONLY my own local posts
      // API go bring everybody else post. No read all my_posts_* again.
      // If no user login, return [] so we no leak previous user post
      if (!myEmail) return [];
      return getLocal(myPostsKey);
    };

    const clean = (all) => {
      // FIX: deleted list na per-user, not global
      // If YOU delete your post, e hide for YOU. If another person delete him own, e no hide for you because your deleted list no get am.
      // But server already no go return deleted post, so this na only for local fallback
      const deletedIds = myEmail ? getLocal(deletedKey).map(String) : [];
      const seen = new Set();
      return all.filter((p) => {
        const id = String(p._id || p.id);
        if (!id) return false;
        if (deletedIds.includes(id)) return false;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
    };

    const load = async () => {
      setLoading(true);
      // Clean old global leak once
      localStorage.removeItem("deleted_posts");
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API}/posts`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("fetch failed");
        const data = await res.json().catch(() => ({}));
        const list = data.data || data.posts || data;
        let api = Array.isArray(list) ? [...list] : [];
        // API first (source of truth for ALL users, all devices), then my local offline posts
        setPosts(clean([...api, ...loadLocal()]));
      } catch {
        // If API fail, show only my local - no leak previous user
        setPosts(clean(loadLocal()));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [myEmail]);

  const featured = posts[0];

  return (
    <div className="min-h-screen bg-[#e8eaee] font-sans w-full overflow-x-hidden">
      <div className="mx-auto w-full px-3 sm:px-6 lg:px-8 py-3 sm:py-5 lg:py-6 max-w-full md:max-w-3xl lg:max-w-6xl xl:max-w-7xl">

        {!loading && featured && (
          <div className="group relative rounded-2xl overflow-hidden h-95 md:h-110 cursor-pointer shadow-md mb-6 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
            <img src={featured.image || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200"} alt={featured.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent group-hover:from-blue-950/90 transition-all duration-500"></div>
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-linear-to-r from-transparent via-white/20 to-transparent"></div>
            <div className="absolute bottom-0 p-6 md:p-8 text-white max-w-2xl transition-transform duration-500 group-hover:-translate-y-2">
              <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold tracking-widest group-hover:bg-blue-600 transition-colors">FEATURED</span>
              <h1 className="text-[26px] md:text-[36px] leading-[1.2] mt-3 font-black group-hover:text-blue-200 transition-colors">{featured.title}</h1>
              <p className="text-white/80 text-sm mt-2 line-clamp-2">{featured.excerpt || featured.description || featured.content?.slice(0, 150)}</p>
              <span className="inline-block mt-4 bg-white text-black px-4 py-2 rounded-full text-xs font-bold opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">Read Now →</span>
            </div>
          </div>
        )}

        <div className="bg-white w-full p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl shadow-md sm:shadow-xl">
          <Content user={user} loading={loading} />
        </div>

        <div className="mt-4 sm:mt-5 lg:mt-6 w-full bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-md">
          <Navbar posts={posts} />
        </div>
      </div>
    </div>
  );
}