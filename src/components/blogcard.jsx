
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function BlogCard({ post, onDelete }) {
  const data = post || {};

  const navigate = useNavigate();

  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState(Number(data.likes) || 0);
  const [copied, setCopied] = useState(false);

  const postId = data._id || data.id;

  const image =
    data.image ||
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1000";

  const title = data.title || "Untitled story";
  const excerpt =
    data.excerpt || data.description || data.content || "";

  const author =
    typeof data.author === "object"
      ? data.author?.name || "Writer"
      : data.author || "Writer";

  const avatar =
    data.avatar ||
    data.author?.avatar ||
    "https://i.pravatar.cc/100?img=12";

  const category =
    typeof data.category === "object"
      ? data.category?.name || data.category?.label || "Journal"
      : data.category || "Journal";

  const goToDetail = () => {
    if (postId) navigate(`/post/${postId}`);
  };

  const toggleLike = (e) => {
    e.stopPropagation();

    setLiked((previous) => {
      setLikes((count) =>
        Math.max(0, count + (previous ? -1 : 1))
      );

      return !previous;
    });
  };

  const toggleSave = (e) => {
    e.stopPropagation();
    setSaved((previous) => !previous);
  };

  const handleShare = async (e) => {
    e.stopPropagation();

    if (!postId) return;

    const url = `${window.location.origin}/post/${postId}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <article
      onClick={goToDetail}
      onKeyDown={(e) => {
        if (e.key === "Enter") goToDetail();
      }}
      role="link"
      tabIndex={0}
      aria-label={`Read ${title}`}
      className="group bg-[#fffefa] border border-[#e9e3d9] overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(41,39,33,0.10)]"
    >

      {/* Image */}
      <div className="relative `aspect-[4/3]` overflow-hidden bg-[#eeeae2]">

        <img
          src={image}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        <div className="absolute inset-0 `bg-gradient-to-t` from-black/30 via-transparent to-transparent opacity-60" />

        {/* Category */}
        <span className="absolute top-4 left-4 bg-[#faf9f6]/95 backdrop-blur-sm text-[#625e57] px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] font-semibold">
          {category}
        </span>

        {/* Save */}
        <button
          onClick={toggleSave}
          aria-label={saved ? "Remove bookmark" : "Save article"}
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center bg-[#faf9f6]/95 backdrop-blur-sm text-[#292721] hover:bg-[#a88752] hover:text-white transition-all duration-300"
        >
          <svg
            viewBox="0 0 24 24"
            fill={saved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.7"
            className="w-4 h-4"
          >
            <path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.75L6 21V4.75Z" />
          </svg>
        </button>

        {saved && (
          <span className="absolute bottom-4 right-4 bg-[#292721] text-white text-[9px] uppercase tracking-widest px-3 py-1.5">
            Saved
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5 sm:p-6">

        {/* Date and reading time */}
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#999187]">
          <span>{formatDate(data.createdAt || data.date)}</span>
          <span className="w-1 h-1 rounded-full bg-[#a88752]" />
          <span>{data.readTime || "5 min read"}</span>
        </div>

        {/* Title */}
        <h2 className="font-serif text-[23px] `leading-[1.25]` text-[#292721] mt-4 transition-colors duration-300 group-hover:text-[#a88752] line-clamp-2">
          {title}
        </h2>

        {/* Excerpt */}
        <p className="text-[13px] leading-6 text-[#89847c] mt-3 line-clamp-3">
          {excerpt}
        </p>

        {/* Author */}
        <div className="flex items-center gap-3 mt-6 pt-5 border-t border-[#eee9e0]">

          <img
            src={avatar}
            alt={author}
            loading="lazy"
            className="w-9 h-9 rounded-full object-cover border border-[#e9e3d9]"
          />

          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[#292721] truncate">
              {author}
            </p>

            <p className="text-[10px] text-[#999187] mt-0.5">
              Contributor
            </p>
          </div>

          <button
            onClick={goToDetail}
            className="text-[11px] uppercase tracking-wider font-semibold text-[#a88752] hover:text-[#292721] transition-colors"
          >
            Read story →
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-[#eee9e0]">

          <button
            onClick={toggleLike}
            aria-label={liked ? "Unlike article" : "Like article"}
            className={`flex items-center gap-2 text-xs transition-colors ${
              liked
                ? "text-red-500"
                : "text-[#89847c] hover:text-red-500"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill={liked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.7"
              className="w-4 h-4"
            >
              <path d="M20.8 8.6c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10A4.6 4.6 0 0 1 12 6.1a4.6 4.6 0 0 1 8.8 2.5Z" />
            </svg>

            {likes}
          </button>

          <div className="flex items-center gap-4">

            <button
              onClick={handleShare}
              className="text-[11px] text-[#89847c] hover:text-[#a88752] transition-colors"
            >
              {copied ? "Copied!" : "Share ↗"}
            </button>

            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm("Are you sure you want to delete this story?")) {
                    onDelete(postId);
                  }
                }}
                aria-label="Delete article"
                className="text-[#b66b62] hover:text-red-700 transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="w-4 h-4"
                >
                  <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
