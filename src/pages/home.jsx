
import { useState, useEffect } from "react";
import Navbar from "../components/navbar";
import Content from "../components/content";

const API = "https://field-notes-staging.up.railway.app/api/v1";

export default function Home({ user }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const myEmail = String(user?.email || "").trim().toLowerCase();
  const myPostsKey = `my_posts_${myEmail}`;
  const deletedKey = `deleted_posts_${myEmail}`;

  useEffect(() => {
    const getLocal = (key) => {
      try {
        const value = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(value) ? value : [];
      } catch {
        return [];
      }
    };

    // Clean and organise posts
    const clean = (all) => {
      const deletedIds = myEmail
        ? getLocal(deletedKey).map(String)
        : [];

      const seen = new Set();

      return all
        .filter((p) => p && typeof p === "object")
        .map((p, index) => {
          const realId = p._id || p.id || p.postId;

          // Fallback for posts without an ID
          const fallbackId =
            `local-${String(p.title || "post").slice(0, 20)}-${p.createdAt || index}`;

          return {
            ...p,
            _id: String(realId || fallbackId),
          };
        })
        .filter((p) => {
          const id = String(p._id);

          if (deletedIds.includes(id)) return false;

          if (seen.has(id)) return false;

          seen.add(id);
          return true;
        })
        .sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();

          return (
            (Number.isFinite(dateB) ? dateB : 0) -
            (Number.isFinite(dateA) ? dateA : 0)
          );
        });
    };

    const load = async () => {
      setLoading(true);

      try {
        const token = localStorage.getItem("token");

        const res = await fetch(`${API}/posts`, {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        });

        if (!res.ok) {
          throw new Error("Failed to fetch posts");
        }

        const data = await res.json();

        const list =
          data?.data?.posts ??
          data?.data ??
          data?.posts ??
          data;

        const api = Array.isArray(list) ? list : [];

        const local = myEmail
          ? getLocal(myPostsKey)
          : [];

        const merged = clean([...api, ...local]);

        console.log(
          "API:",
          api.length,
          "LOCAL:",
          local.length,
          "TOTAL SHOWING:",
          merged.length
        );

        setPosts(merged);
      } catch (error) {
        console.error("Error loading posts:", error);

        const local = myEmail
          ? getLocal(myPostsKey)
          : [];

        setPosts(clean(local));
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

        {/* Featured Blog */}
        {!loading && featured && (
          <div
            className="group relative rounded-2xl overflow-hidden h-[380px] md:h-[440px] cursor-pointer shadow-md mb-6 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1"
            onClick={() => {
              window.location.href = `/post/${encodeURIComponent(featured._id)}`;
            }}
            role="link"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                window.location.href = `/post/${encodeURIComponent(featured._id)}`;
              }
            }}
          >
            <img
              src={
                featured.image ||
                "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200"
              }
              alt={featured.title || "Featured blog post"}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
            />

            <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent"></div>

            <div className="absolute bottom-0 p-6 md:p-8 text-white max-w-2xl">

              <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold tracking-widest">
                FEATURED
              </span>

              <h1 className="text-[26px] md:text-[36px] leading-[1.2] mt-3 font-black">
                {featured.title}
              </h1>

              <p className="text-white/80 text-sm mt-2 line-clamp-2">
                {featured.excerpt ||
                  featured.description ||
                  featured.content?.slice(0, 150)}
              </p>

            </div>
          </div>
        )}

        {/* Content Section */}
        <div className="bg-white w-full p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl shadow-md sm:shadow-xl">
          <Content user={user} loading={loading} />
        </div>

        {/* All Blog Cards */}
        <div className="mt-4 sm:mt-5 lg:mt-6 w-full bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-md">
          <Navbar posts={posts} />
        </div>

      </div>
    </div>
  );
}