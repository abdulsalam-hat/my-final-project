
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

const API = "https://field-notes-staging.up.railway.app/api/v1";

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

  const myEmail = String(user?.email || "").trim().toLowerCase();

  useEffect(() => {
    let cancelled = false;

    const extractPosts = (data) => {
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.posts)) return data.posts;
      if (Array.isArray(data?.data)) return data.data;
      if (Array.isArray(data?.data?.posts)) return data.data.posts;
      return [];
    };

    const fetchPost = async () => {
      setLoading(true);
      setPost(null);

      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/posts/${id}`, {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        });

        let found = null;

        if (response.ok) {
          const data = await response.json();
          found = data.post || data.data?.post || data.data || data;

          if (!found?.title) found = null;
        }

        // Fallback: search all server posts.
        if (!found) {
          const allResponse = await fetch(`${API}/posts`, {
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {},
          });

          if (allResponse.ok) {
            const data = await allResponse.json();

            found = extractPosts(data).find(
              (item) => String(item._id || item.id) === String(id)
            );
          }
        }

        // Fallback: search locally saved posts.
        if (!found) {
          Object.keys(localStorage).forEach((key) => {
            if (!key.startsWith("my_posts_")) return;

            try {
              const local = JSON.parse(
                localStorage.getItem(key) || "[]"
              );

              if (!Array.isArray(local)) return;

              const match = local.find(
                (item) =>
                  String(item._id || item.id) === String(id)
              );

              if (match) found = match;
            } catch {
              // Ignore invalid local storage entries.
            }
          });
        }

        if (!cancelled) {
          setPost(found?.title ? found : null);
          setLikes(Number(found?.likes) || 0);
        }
      } catch (error) {
        console.error("Article loading error:", error);

        if (!cancelled) setPost(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchPost();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Reading progress.
  useEffect(() => {
    const updateProgress = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;

      const percentage =
        scrollable > 0
          ? (window.scrollY / scrollable) * 100
          : 0;

      setProgress(Math.min(100, Math.max(0, percentage)));
    };

    window.addEventListener("scroll", updateProgress, {
      passive: true,
    });

    updateProgress();

    return () => window.removeEventListener("scroll", updateProgress);
  }, [post]);

  const author =
    typeof post?.author === "object" && post?.author !== null
      ? post.author
      : {};

  const authorName =
    author.name ||
    author.username ||
    (typeof post?.author === "string" ? post.author : "") ||
    "Guest Author";

  const authorAvatar =
    author.avatar ||
    post?.avatar ||
    "https://i.pravatar.cc/100?img=12";

  const authorEmail = String(
    author.email || post?.authorEmail || ""
  ).trim().toLowerCase();

  const authorId = String(
    author._id ||
    author.id ||
    post?.authorId ||
    post?.userId ||
    ""
  );

  const isMine =
    Boolean(user) &&
    (
      (myEmail && authorEmail && myEmail === authorEmail) ||
      (user._id && authorId && String(user._id) === authorId) ||
      (user.id && authorId && String(user.id) === authorId) ||
      (
        typeof post?.author === "string" &&
        (post.author === user.name || post.author === user.email)
      )
    );

  const category =
    post?.category?.name ||
    post?.category ||
    post?.tags?.[0] ||
    "Journal";

  const tags = Array.isArray(post?.tags)
    ? post.tags.map((tag) =>
        typeof tag === "object"
          ? tag.name || tag.label
          : tag
      ).filter(Boolean)
    : typeof post?.tags === "string"
    ? post.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
    : [];

  const handleLike = () => {
    setLiked((previous) => {
      setLikes((count) => Math.max(0, count + (previous ? -1 : 1)));
      return !previous;
    });
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title,
          text: post.description || post.title,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          alert("Unable to share this article.");
        }
      }
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this story?")) {
      return;
    }

    const postId = String(post._id || post.id || id);
    const deletedKey = `deleted_posts_${myEmail}`;

    try {
      const previous = JSON.parse(
        localStorage.getItem(deletedKey) || "[]"
      );

      const deleted = Array.isArray(previous) ? previous : [];

      if (!deleted.map(String).includes(postId)) {
        localStorage.setItem(
          deletedKey,
          JSON.stringify([...deleted, postId])
        );
      }

      const myPostsKey = `my_posts_${myEmail}`;

      const local = JSON.parse(
        localStorage.getItem(myPostsKey) || "[]"
      );

      if (Array.isArray(local)) {
        localStorage.setItem(
          myPostsKey,
          JSON.stringify(
            local.filter(
              (item) => String(item._id || item.id) !== postId
            )
          )
        );
      }
    } catch (error) {
      console.error("Local deletion error:", error);
    }

    if (!postId.startsWith("local-")) {
      try {
        const token = localStorage.getItem("token");

        if (token) {
          const response = await fetch(`${API}/posts/${postId}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            console.error("Server deletion was not confirmed.");
          }
        }
      } catch (error) {
        console.error("Server deletion error:", error);
      }
    }

    navigate("/");
  };

  // Loading screen.
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f6f1] flex items-center justify-center">
        <div className="text-center">
          <p className="font-serif text-3xl text-[#292721]">
            Field Notes<span className="text-[#b18b54]">.</span>
          </p>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#a7834e] mt-4 animate-pulse">
            Preparing your story
          </p>
        </div>
      </div>
    );
  }

  // Not found screen.
  if (!post) {
    return (
      <div className="min-h-screen bg-[#f8f6f1] flex items-center justify-center px-6">
        <div className="text-center">
          <p className="font-serif text-5xl text-[#292721]">Oh dear.</p>
          <p className="text-sm text-[#89847c] mt-4">
            We couldn't find this story.
          </p>
          <Link
            to="/"
            className="inline-block mt-7 bg-[#292721] text-white px-7 py-3 text-xs uppercase tracking-widest"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#292721]">

      {/* Reading progress */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-[#e9e4db] `z-[100]`">
        <div
          className="h-full bg-[#b18b54] transition-[width] duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Navigation */}
      <nav className="max-w-5xl mx-auto px-5 sm:px-8 py-7 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="text-xs uppercase tracking-widest text-[#777168] hover:text-[#a7834e] transition-colors"
        >
          ← Back
        </button>

        <Link
          to="/"
          className="font-serif text-2xl tracking-tight"
        >
          Field Notes<span className="text-[#b18b54]">.</span>
        </Link>

        <button
          onClick={handleShare}
          className="text-xs uppercase tracking-widest text-[#777168] hover:text-[#a7834e] transition-colors"
        >
          Share ↗
        </button>
      </nav>

      <article className="max-w-4xl mx-auto px-5 sm:px-8 pb-20">

        {/* Article introduction */}
        <header className="text-center pt-12 md:pt-16 pb-10">

          <p className="text-[10px] uppercase tracking-[0.35em] text-[#a7834e] mb-7">
            {category}
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.15] tracking-tight">
            {post.title}
          </h1>

          {post.description && post.content && (
            <p className="text-[#777168] text-base leading-8 max-w-2xl mx-auto mt-7">
              {post.description}
            </p>
          )}

          {/* Author details */}
          <div className="flex items-center justify-center gap-4 mt-10">

            <img
              src={authorAvatar}
              alt={authorName}
              className="w-12 h-12 rounded-full object-cover"
            />

            <div className="text-left">
              <p className="text-sm font-semibold">{authorName}</p>

              <p className="text-xs text-[#89847c] mt-1">
                {post.createdAt
                  ? new Date(post.createdAt).toLocaleDateString(
                      "en-US",
                      {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      }
                    )
                  : "Field Notes"}{" "}
                · {post.readTime || "5 min read"}
              </p>
            </div>

          </div>

        </header>

        {/* Cover image */}
        {(post.image || post.imageUrl || post.coverImage) && (
          <div className="w-full `aspect-[16/9]` overflow-hidden mb-12 bg-[#eee9df]">
            <img
              src={post.image || post.imageUrl || post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Article body */}
        <div className="max-w-3xl mx-auto">

          <div className="font-serif text-lg sm:text-xl `leading-[2]` text-[#464139] whitespace-pre-wrap `break-words`">
            {post.content || post.description || "No article content available."}
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-12 pt-8 border-t border-[#ded8ce]">
              {tags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className="border border-[#ded8ce] px-4 py-2 text-[10px] uppercase tracking-widest text-[#777168]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Article actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-10 py-7 border-y border-[#ded8ce]">

            <div className="flex flex-wrap gap-3">

              <button
                onClick={handleLike}
                className={`px-5 py-3 text-xs uppercase tracking-widest transition-colors ${
                  liked
                    ? "bg-[#f4e7e2] text-[#b34e46]"
                    : "bg-[#eee9df] text-[#625e57] hover:bg-[#e8d9d0]"
                }`}
              >
                {liked ? "♥ Liked" : "♡ Like"} · {likes}
              </button>

              <button
                onClick={() => setSaved(!saved)}
                className={`px-5 py-3 text-xs uppercase tracking-widest transition-colors ${
                  saved
                    ? "bg-[#e9dfcc] text-[#8b6937]"
                    : "bg-[#eee9df] text-[#625e57] hover:bg-[#e9dfcc]"
                }`}
              >
                {saved ? "✓ Saved" : "Save story"}
              </button>

              <button
                onClick={handleShare}
                className="px-5 py-3 text-xs uppercase tracking-widest bg-[#eee9df] text-[#625e57] hover:bg-[#e9dfcc] transition-colors"
              >
                {copied ? "Copied!" : "Share ↗"}
              </button>

            </div>

            {isMine && (
              <button
                onClick={handleDelete}
                className="text-xs uppercase tracking-widest text-red-500 hover:text-red-700"
              >
                Delete story
              </button>
            )}

          </div>

        </div>

      </article>

      {/* Closing section */}
      <footer className="bg-[#292721] text-[#f8f6f1] text-center py-16 px-6">
        <p className="font-serif text-3xl">
          Field Notes<span className="text-[#b18b54]">.</span>
        </p>

        <p className="text-xs text-[#aaa39a] mt-4">
          Thank you for spending time with this story.
        </p>

        <Link
          to="/"
          className="inline-block mt-7 text-[10px] uppercase tracking-[0.25em] text-[#c5a46d] hover:text-white transition-colors"
        >
          Explore more stories →
        </Link>
      </footer>

    </main>
  );
}
