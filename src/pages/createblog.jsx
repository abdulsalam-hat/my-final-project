import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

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

  // FIX FOR PHONE: Compress any phone photo to max 800px / ~200KB before sending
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
      setError("Please pick a photo, not video.");
      return;
    }
    setCompressing(true);
    try {
      setPreview(URL.createObjectURL(file));
      const compressed = await compressImage(file);
      setImage(compressed);
    } catch {
      setError("Cannot read this photo. Try another photo or use Image URL.");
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

  const saveLocal = (newPost, user) => {
    if (!user?.email) return;
    const email = String(user.email).trim().toLowerCase();
    const key = `my_posts_${email}`;
    const localPosts = JSON.parse(localStorage.getItem(key) || "[]");
    // No duplicate if same id already dey
    const filteredOld = localPosts.filter((p) => String(p._id || p.id) !== String(newPost._id || newPost.id));
    filteredOld.unshift(newPost);
    localStorage.setItem(key, JSON.stringify(filteredOld));
    // FIX: Make sure new post no dey inside YOUR OWN deleted list - NOT global
    try {
      const deletedKey = `deleted_posts_${email}`;
      const deleted = JSON.parse(localStorage.getItem(deletedKey) || "[]");
      const filtered = deleted.filter((id) => String(id) !== String(newPost._id || newPost.id));
      localStorage.setItem(deletedKey, JSON.stringify(filtered));
    } catch {}
  };

  const getUser = () => {
    if (propUser?.email) return { ...propUser, email: String(propUser.email).trim().toLowerCase() };
    try {
      const u = JSON.parse(localStorage.getItem("blog_user") || "{}");
      if (u.email) u.email = String(u.email).trim().toLowerCase();
      return u;
    } catch { return {}; }
  };

  const buildPost = (id, user) => {
    const finalImage = image || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800";
    const userId = user._id || user.id;
    return {
      _id: id,
      id: id,
      title,
      description,
      content: description,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      image: finalImage,
      // Save author in ALL formats so Profile go match anyhow
      author: {
        _id: userId,
        id: userId,
        name: user.name || "You",
        email: user.email,
        avatar: user.avatar,
      },
      authorEmail: user.email,
      authorId: userId,
      userId: userId,
      email: user.email,
      createdAt: new Date().toISOString(),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!title.trim() || !description.trim()) return;
    if (compressing) {
      setError("Wait, photo still dey compress...");
      return;
    }
    setLoading(true);
    const token = localStorage.getItem("token");
    const user = getUser();
    if (!token || !user?.email) {
      alert("Please login first");
      navigate("/signin");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(
        "https://field-notes-staging.up.railway.app/api/v1/posts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            title,
            description,
            content: description,
            tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
            image: image || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
            // FIX: Send author too, so backend wey no dey use token go still know owner
            author: {
              _id: user._id || user.id,
              id: user._id || user.id,
              name: user.name || "You",
              email: user.email,
              avatar: user.avatar,
            },
            authorEmail: user.email,
            authorId: user._id || user.id,
            email: user.email,
          }),
        }
      );

      const savedData = await res.json().catch(() => ({}));
      // FIX FOR PHONE: No hide server error as "offline" again
      // Before: e dey save local and navigate, you think e work but laptop no see am
      // Now: e show real error, you fit retry
      if (!res.ok) {
        setError("Server say: " + (savedData.message || savedData.error || "Try smaller photo / login again"));
        setLoading(false);
        return;
      }

      const serverPost = savedData.post || savedData.data || savedData;
      // FIX: If server return full post with author, use am. If not, use our buildPost
      const newPost = serverPost && serverPost._id
        ? {
            ...buildPost(serverPost._id || serverPost.id, user),
            ...serverPost,
            _id: serverPost._id || serverPost.id,
            id: serverPost._id || serverPost.id,
            author: serverPost.author || buildPost(serverPost._id, user).author,
            authorEmail: serverPost.author?.email || serverPost.authorEmail || user.email,
          }
        : buildPost(`local-${Date.now()}`, user);

      saveLocal(newPost, user);
      navigate("/profile");
    } catch (err) {
      // Only for true network fail, show error - no fake "saved offline" navigate
      setError("Network fail. Check your data/WiFi and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto p-5 space-y-4">
      <Link to="/profile" className="text-sm underline">← Back to Profile</Link>
      <h1 className="text-xl font-bold">Create Post</h1>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        className="w-full border p-2 rounded"
        required
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description"
        className="w-full border p-2 rounded h-28"
        required
      />

      <input
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="Tags - e.g. Technology, Design"
        className="w-full border p-2 rounded"
      />

      <div>
        <label className="block text-sm font-semibold mb-2">Cover Image</label>

        <div className="flex bg-gray-100 rounded-full p-1 mb-3">
          <button
            type="button"
            onClick={() => setImageMode("upload")}
            className={`flex-1 py-1.5 rounded-full text-sm font-semibold ${imageMode === "upload" ? "bg-black text-white" : "text-gray-600"}`}
          >
            📸 Upload
          </button>
          <button
            type="button"
            onClick={() => setImageMode("url")}
            className={`flex-1 py-1.5 rounded-full text-sm font-semibold ${imageMode === "url" ? "bg-black text-white" : "text-gray-600"}`}
          >
            🔗 Image URL
          </button>
        </div>

        {imageMode === "upload" && !preview && (
          <label className="block w-full border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:bg-gray-50">
            <p className="text-3xl">📸</p>
            <p className="text-sm font-semibold mt-2">Click to upload image</p>
            <p className="text-xs text-gray-400">From your phone / gallery - auto compressed</p>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
        )}

        {imageMode === "url" && !preview && (
          <input
            value={imageUrl}
            onChange={handleUrlChange}
            placeholder="Paste image URL - https://..."
            className="w-full border p-2 rounded"
          />
        )}

        {preview && (
          <div className="relative">
            <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
            <button
              type="button"
              onClick={removeImage}
              className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full"
            >
              ✕ Remove
            </button>
            <p className="text-center text-xs text-gray-400 mt-2">
              {compressing ? "Compressing photo... wait" : imageMode === "upload" ? "Uploaded from your device - compressed ✅" : "From URL"}
            </p>
          </div>
        )}
      </div>

      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-lg font-semibold">{error}</p>}
      {compressing && <p className="bg-blue-50 text-blue-600 text-sm p-3 rounded-lg">Compressing your photo... no press Post yet</p>}

      <button
        type="submit"
        disabled={loading || compressing}
        className="w-full bg-black text-white py-2 rounded disabled:opacity-60"
      >
        {compressing ? "Compressing..." : loading ? "Posting..." : "Post"}
      </button>
    </form>
  );
}