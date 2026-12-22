
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/navbar";

const API = "https://field-notes-staging.up.railway.app/api/v1";

export default function Home({ user }) {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const myEmail = String(user?.email || "").trim().toLowerCase();
  const myPostsKey = `my_posts_${myEmail}`;
  const deletedKey = `deleted_posts_${myEmail}`;

  useEffect(() => {
    let cancelled = false;

    const getLocal = (key) => {
      try {
        const value = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(value) ? value : [];
      } catch {
        return [];
      }
    };

    const extractPosts = (data) => {
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.posts)) return data.posts;
      if (Array.isArray(data?.data)) return data.data;
      if (Array.isArray(data?.data?.posts)) return data.data.posts;
      return [];
    };

    const cleanPosts = (items) => {
      const deletedIds = myEmail
        ? getLocal(deletedKey).map(String)
        : [];

      const seen = new Set();

      return items
        .filter((post) => post && typeof post === "object")
        .map((post, index) => {
          const originalId = post._id || post.id || post.postId;

          return {
            ...post,
            _id:
              originalId ||
              `local-${index}-${post.title || "article"}-${post.createdAt || ""}`,
          };
        })
        .filter((post) => {
          const id = String(post._id);

          if (deletedIds.includes(id) || seen.has(id)) return false;

          seen.add(id);
          return true;
        })
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        );
    };

    const loadPosts = async () => {
      setLoading(true);
      setError(false);

      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/posts`, {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        });

        if (!response.ok) {
          throw new Error("Unable to load articles");
        }

        const data = await response.json();

        const apiPosts = extractPosts(data);
        const localPosts = myEmail ? getLocal(myPostsKey) : [];

        if (!cancelled) {
          setPosts(cleanPosts([...apiPosts, ...localPosts]));
        }
      } catch (err) {
        console.error("Loading posts failed:", err);

        const localPosts = myEmail ? getLocal(myPostsKey) : [];

        if (!cancelled) {
          setPosts(cleanPosts(localPosts));
          setError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPosts();

    return () => {
      cancelled = true;
    };
  }, [myEmail]);

  const featured = posts[0];

  const getAuthor = (post) => {
    if (!post) return "Field Notes";

    if (typeof post.author === "object" && post.author !== null) {
      return post.author.name || post.author.username || "Guest Author";
    }

    return post.author || "Guest Author";
  };

  const getDescription = (post) => {
    if (!post) return "";

    return (
      post.excerpt ||
      post.description ||
      (typeof post.content === "string"
        ? post.content.slice(0, 180)
        : "Discover the ideas and perspectives behind this story.")
    );
  };

  const getImage = (post) =>
    post?.image ||
    post?.imageUrl ||
    post?.coverImage ||
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1400";

  const openPost = (post) => {
    if (!post?._id) return;
    navigate(`/post/${post._id}`);
  };

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#f8f6f1] text-[#28251f]">

      {/* Minimal editorial introduction */}
      <section className="mx-auto `max-w-[1440px]` px-5 sm:px-8 lg:px-14 pt-12 md:pt-20 pb-10">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#ded8ce] pb-9">

          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[#a7834e] font-semibold mb-4">
              A journal for curious minds
            </p>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-tight">
              Ideas worth
              <br />
              <span className="italic text-[#a7834e]">sharing.</span>
            </h1>
          </div>

          <div className="max-w-xs">
            <p className="text-sm leading-7 text-[#777168]">
              Explore thoughtful stories, discover fresh perspectives
              and share the things that matter.
            </p>

            {user && (
              <button
                onClick={() => navigate("/create")}
                className="mt-5 inline-flex items-center gap-3 text-xs uppercase tracking-[0.15em] font-semibold text-[#8b6937] hover:gap-5 transition-all"
              >
                Write a story <span>→</span>
              </button>
            )}
          </div>

        </div>

      </section>

      {/* Featured article */}
      {loading ? (
        <section className="mx-auto `max-w-[1440px]` px-5 sm:px-8 lg:px-14">
          <div className="`h-[360px]` `md:h-[480px]` bg-[#eae5dc] animate-pulse rounded-sm" />
        </section>
      ) : featured ? (
        <section className="mx-auto `max-w-[1440px]` px-5 sm:px-8 lg:px-14 pb-12">

          <div
            onClick={() => openPost(featured)}
            onKeyDown={(event) => {
              if (event.key === "Enter") openPost(featured);
            }}
            role="link"
            tabIndex={0}
            className="group relative `h-[380px]` `sm:h-[430px]` `lg:h-[500px]` overflow-hidden cursor-pointer bg-[#292721]"
          >

            <img
              src={getImage(featured)}
              alt={featured.title || "Featured article"}
              className="absolute inset-0 w-full h-full object-cover opacity-75 transition-transform duration-1000 group-hover:scale-105"
            />

            <div className="absolute inset-0 `bg-gradient-to-t` from-black/90 via-black/25 to-black/5" />

            <div className="absolute top-6 left-6 md:top-9 md:left-10">
              <span className="border border-white/50 text-white px-4 py-2 text-[9px] tracking-[0.25em] uppercase backdrop-blur-sm">
                Editor's pick
              </span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-14 text-white">

              <p className="text-[10px] uppercase tracking-[0.3em] text-[#e0c18f] mb-4">
                {featured.category?.name ||
                  featured.category ||
                  "Featured story"}
              </p>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl max-w-3xl leading-tight">
                {featured.title || "Untitled story"}
              </h2>

              <p className="mt-4 text-sm text-white/75 max-w-xl leading-7 line-clamp-2">
                {getDescription(featured)}
              </p>

              <div className="flex items-center justify-between gap-4 mt-7 max-w-xl">
                <span className="text-xs text-white/75">
                  By {getAuthor(featured)}
                </span>

                <span className="text-xs uppercase tracking-[0.2em] text-[#e0c18f] group-hover:translate-x-2 transition-transform">
                  Read story →
                </span>
              </div>

            </div>
          </div>

        </section>
      ) : (
        <section className="mx-auto `max-w-[1440px]` px-5 sm:px-8 lg:px-14 pb-12">
          <div className="bg-[#eee9df] px-6 py-20 text-center">
            <p className="font-serif text-3xl">Your next story starts here.</p>
            <p className="text-sm text-[#777168] mt-3">
              There are no published articles yet.
            </p>
            <button
              onClick={() => navigate(user ? "/create" : "/signin")}
              className="mt-6 bg-[#292721] text-white px-6 py-3 text-xs uppercase tracking-widest"
            >
              Start writing
            </button>
          </div>
        </section>
      )}

      {/* Journal */}
      <section className="mx-auto `max-w-[1440px]` px-5 sm:px-8 lg:px-14 pb-20">

        <Navbar posts={posts} />

        {error && (
          <p className="text-center text-xs text-[#8b6937] mt-6">
            We couldn't connect to the server. Showing your available saved articles.
          </p>
        )}

      </section>

      {/* Closing editorial detail */}
      <section className="bg-[#292721] text-[#f8f6f1] py-16 md:py-20 px-6 text-center">
        <p className="text-[9px] uppercase tracking-[0.4em] text-[#c5a46d] mb-5">
          Field Notes
        </p>

        <p className="font-serif italic text-2xl sm:text-3xl md:text-4xl max-w-2xl mx-auto leading-relaxed">
          "Every great idea deserves a place to be heard."
        </p>

        <div className="w-12 h-px bg-[#b18b54] mx-auto mt-8" />
      </section>

    </main>
  );
}
