
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API = "https://field-notes-staging.up.railway.app/api/v1";

export default function Createblog({ user: propUser }) {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [image, setImage] = useState("");
  const [preview, setPreview] = useState("");
  const [imageMode, setImageMode] = useState("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [compressing, setCompressing] = useState(false);

  const compressImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const img = new Image();

        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX = 800;

          let w = img.width;
          let h = img.height;

          if (w > MAX) {
            h = (h * MAX) / w;
            w = MAX;
          }

          canvas.width = w;
          canvas.height = h;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);

          resolve(canvas.toDataURL("image/jpeg", 0.7));
        };

        img.onerror = () => reject(new Error("Invalid image"));
        img.src = e.target.result;
      };

      reader.onerror = () => reject(new Error("Cannot read file"));
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    setCompressing(true);

    try {
      const compressed = await compressImage(file);
      setImage(compressed);
      setPreview(compressed);
      setImageUrl("");
    } catch {
      setError("Unable to process this image. Try another one.");
    } finally {
      setCompressing(false);
    }

    e.target.value = "";
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    setImage(url);
    setPreview(url);
  };

  const removeImage = () => {
    setImage("");
    setPreview("");
    setImageUrl("");
  };

  const getUser = () => {
    if (propUser?.email) {
      return {
        ...propUser,
        email: String(propUser.email).trim().toLowerCase(),
      };
    }

    try {
      const u = JSON.parse(localStorage.getItem("blog_user") || "{}");

      if (u.email) {
        u.email = String(u.email).trim().toLowerCase();
      }

      return u;
    } catch {
      return {};
    }
  };

  const buildPost = (id, user) => ({
    _id: id,
    id,
    title,
    description,
    content: description,
    tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
    image:
      image ||
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
    author: {
      _id: user._id || user.id,
      id: user._id || user.id,
      name: user.name || "You",
      email: user.email,
      avatar: user.avatar,
    },
    authorEmail: user.email,
    authorId: user._id || user.id,
    userId: user._id || user.id,
    email: user.email,
    createdAt: new Date().toISOString(),
  });

  const saveLocal = (newPost, user) => {
    if (!user?.email) return;

    const email = user.email;
    const key = `my_posts_${email}`;

    let localPosts = [];

    try {
      const stored = JSON.parse(localStorage.getItem(key) || "[]");
      localPosts = Array.isArray(stored) ? stored : [];
    } catch {
      localPosts = [];
    }

    const filtered = localPosts.filter(
      (p) =>
        String(p._id || p.id) !==
        String(newPost._id || newPost.id)
    );

    filtered.unshift(newPost);

    localStorage.setItem(key, JSON.stringify(filtered));

    try {
      const deletedKey = `deleted_posts_${email}`;
      const deleted = JSON.parse(
        localStorage.getItem(deletedKey) || "[]"
      );

      localStorage.setItem(
        deletedKey,
        JSON.stringify(
          deleted.filter(
            (id) => String(id) !== String(newPost._id || newPost.id)
          )
        )
      );
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !description.trim()) {
      setError("Please enter a title and story before publishing.");
      return;
    }

    if (compressing) {
      setError("Please wait while your image is being processed.");
      return;
    }

    if (imageMode === "url" && imageUrl.trim()) {
      try {
        const parsed = new URL(imageUrl.trim());

        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        setError("Please enter a valid image URL.");
        return;
      }
    }

    setLoading(true);

    const token = localStorage.getItem("token");
    const currentUser = getUser();

    if (!token || !currentUser?.email) {
      setError("Please sign in before publishing your story.");
      setLoading(false);
      navigate("/signin");
      return;
    }

    try {
      const res = await fetch(`${API}/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          content: description.trim(),
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          image:
            image ||
            "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
          author: {
            _id: currentUser._id || currentUser.id,
            id: currentUser._id || currentUser.id,
            name: currentUser.name || "You",
            email: currentUser.email,
            avatar: currentUser.avatar,
          },
          authorEmail: currentUser.email,
          authorId: currentUser._id || currentUser.id,
          email: currentUser.email,
        }),
      });

      const savedData = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          savedData.message ||
          savedData.error ||
          "Unable to publish your story."
        );
      }

      const serverPost =
        savedData.post ||
        savedData.data?.post ||
        savedData.data ||
        savedData;

      if (
        !serverPost ||
        typeof serverPost !== "object" ||
        Array.isArray(serverPost)
      ) {
        throw new Error("The server returned an unexpected response.");
      }

      const postId = serverPost._id || serverPost.id;

      if (!postId) {
        throw new Error("Your post was submitted, but no post ID was returned.");
      }

      const newPost = {
        ...buildPost(postId, currentUser),
        ...serverPost,
        _id: postId,
        id: postId,
        author: serverPost.author || buildPost(postId, currentUser).author,
        authorEmail:
          serverPost.author?.email ||
          serverPost.authorEmail ||
          currentUser.email,
      };

      saveLocal(newPost, currentUser);

      navigate("/profile");
    } catch (err) {
      setError(
        err.message || "Network error. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full bg-[#faf9f6] border border-[#e5dfd5] px-4 py-4 text-sm text-[#292721] placeholder:text-[#aaa39a] outline-none focus:border-[#a88752] focus:ring-2 focus:ring-[#a88752]/10 transition-all duration-300";

  return (
    <div className="min-h-screen bg-[#f5f3ee] px-4 py-10 sm:py-16">

      <div className="max-w-4xl mx-auto">

        {/* Back link */}
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#89847c] hover:text-[#a88752] transition-colors mb-10"
        >
          ← Back to profile
        </Link>

        {/* Heading */}
        <div className="text-center mb-12">

          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="w-8 h-px bg-[#a88752]" />
            <span className="text-[10px] uppercase tracking-[0.35em] text-[#a88752]">
              The writing studio
            </span>
            <span className="w-8 h-px bg-[#a88752]" />
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl text-[#292721]">
            Create something
            <span className="italic text-[#a88752]"> meaningful.</span>
          </h1>

          <p className="text-sm text-[#89847c] mt-4 max-w-lg mx-auto leading-7">
            Every story begins with an idea. Give yours a voice
            and share it with the Field Notes community.
          </p>
        </div>

        {/* Writing form */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#fffefa] border border-[#e9e3d9] shadow-[0_15px_50px_rgba(41,39,33,0.04)] p-5 sm:p-9 md:p-12"
        >

          {/* Form heading */}
          <div className="flex items-center justify-between pb-5 border-b border-[#eee9e0] mb-8">
            <div>
              <p className="font-serif text-xl text-[#292721]">
                Your new story
              </p>
              <p className="text-[11px] text-[#999187] mt-1">
                Take your time. Make it worth reading.
              </p>
            </div>

            <span className="text-[9px] uppercase tracking-widest text-[#a88752] border border-[#e9e0d1] px-3 py-2">
              New draft
            </span>
          </div>

          {/* Title */}
          <div className="mb-7">
            <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#625e57] mb-3">
              Story title *
            </label>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your story a beautiful title..."
              className={`${inputStyle} font-serif text-lg`}
              maxLength={150}
              required
            />

            <p className="text-right text-[10px] text-[#aaa39a] mt-2">
              {title.length}/150
            </p>
          </div>

          {/* Description */}
          <div className="mb-7">
            <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#625e57] mb-3">
              Your story *
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Start writing your thoughts, experiences and ideas..."
              className={`${inputStyle} \`min-h-[240px]\` sm:min-h-[320px] resize-y leading-7`}
              required
            />

            <p className="text-right text-[10px] text-[#aaa39a] mt-2">
              {description.trim().split(/\s+/).filter(Boolean).length} words
            </p>
          </div>

          {/* Tags */}
          <div className="mb-9">
            <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#625e57] mb-3">
              Categories & tags
            </label>

            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Technology, Design, Productivity..."
              className={inputStyle}
            />

            <p className="text-[11px] text-[#999187] mt-2">
              Separate each tag with a comma.
            </p>

            {tags.trim() && (
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.split(",").map((tag, index) =>
                  tag.trim() ? (
                    <span
                      key={`${tag}-${index}`}
                      className="bg-[#f0ece4] text-[#8b6937] px-3 py-1.5 text-[10px] rounded-full"
                    >
                      {tag.trim()}
                    </span>
                  ) : null
                )}
              </div>
            )}
          </div>

          {/* Cover image */}
          <div className="mb-9">
            <div className="mb-4">
              <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#625e57]">
                Cover image
              </label>

              <p className="text-[11px] text-[#999187] mt-2">
                Choose an image that captures the feeling of your story.
              </p>
            </div>

            {/* Image modes */}
            <div className="flex bg-[#f0ede6] p-1 mb-5">
              <button
                type="button"
                onClick={() => {
                  setImageMode("upload");
                  removeImage();
                }}
                className={`flex-1 py-3 text-xs font-semibold transition-all ${
                  imageMode === "upload"
                    ? "bg-[#292721] text-white shadow"
                    : "text-[#89847c]"
                }`}
              >
                Upload image
              </button>

              <button
                type="button"
                onClick={() => {
                  setImageMode("url");
                  removeImage();
                }}
                className={`flex-1 py-3 text-xs font-semibold transition-all ${
                  imageMode === "url"
                    ? "bg-[#292721] text-white shadow"
                    : "text-[#89847c]"
                }`}
              >
                Image URL
              </button>
            </div>

            {/* Upload */}
            {imageMode === "upload" && !preview && (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#ded8ce] bg-[#faf9f6] p-10 sm:p-14 text-center cursor-pointer hover:border-[#a88752] hover:bg-[#f7f4ed] transition-all duration-300">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="w-10 h-10 text-[#a88752] mb-4"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="m21 15-5-5L5 21" />
                </svg>

                <p className="font-serif text-lg text-[#292721]">
                  Add a cover image
                </p>

                <p className="text-xs text-[#999187] mt-2">
                  Click to browse your device
                </p>

                <p className="text-[10px] text-[#aaa39a] mt-3">
                  Images are automatically compressed.
                </p>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}

            {/* Image URL */}
            {imageMode === "url" && !preview && (
              <input
                value={imageUrl}
                onChange={handleUrlChange}
                placeholder="https://example.com/image.jpg"
                className={inputStyle}
              />
            )}

            {/* Preview */}
            {preview && (
              <div className="relative border border-[#e9e3d9] p-2 bg-[#faf9f6]">
                <img
                  src={preview}
                  alt="Cover preview"
                  className="w-full aspect-video object-cover"
                  onError={() => {
                    if (imageMode === "url") {
                      setError("This image URL could not be loaded.");
                      setImage("");
                      setPreview("");
                    }
                  }}
                />

                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-4 right-4 bg-[#292721] text-white px-4 py-2 text-xs hover:bg-red-600 transition-colors"
                >
                  Remove image ✕
                </button>

                <p className="text-center text-[10px] text-[#89847c] py-3">
                  {compressing
                    ? "Processing image..."
                    : "Your cover image is ready"}
                </p>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-xs p-4 mb-6">
              {error}
            </div>
          )}

          {compressing && (
            <p className="text-xs text-[#a88752] mb-5 animate-pulse">
              Processing your image. Please wait...
            </p>
          )}

          {/* Publish */}
          <div className="pt-6 border-t border-[#eee9e0]">
            <button
              type="submit"
              disabled={loading || compressing}
              className="w-full bg-[#292721] text-[#faf9f6] py-4 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#a88752] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {compressing
                ? "Processing image..."
                : loading
                ? "Publishing your story..."
                : "Publish your story →"}
            </button>

            <p className="text-center text-[10px] text-[#aaa39a] mt-4">
              Your story will be shared with the Field Notes community.
            </p>
          </div>
        </form>

        <p className="text-center font-serif italic text-[#aaa39a] text-sm mt-10">
          "The beginning of every great story is a single thought."
        </p>

      </div>
    </div>
  );
}
