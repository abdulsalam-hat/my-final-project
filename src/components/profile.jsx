
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

const API = "https://field-notes-staging.up.railway.app/api/v1";

export default function Profile({ user, onLogout, onUpdateUser }) {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingAvatar, setSavingAvatar] = useState(false);

  const myEmail = String(user?.email || "").trim().toLowerCase();
  const myId = String(user?._id || user?.id || "");

  const myPostsKey = `my_posts_${myEmail}`;
  const deletedKey = `deleted_posts_${myEmail}`;

  const avatar =
    user?.avatar ||
    localStorage.getItem(`avatar_${user?.email}`) ||
    "https://i.pravatar.cc/150";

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

    const loadMyPosts = async () => {
      if (!myEmail) {
        setMyPosts([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      const deleted = getLocal(deletedKey).map(String);
      const localPosts = getLocal(myPostsKey);

      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/posts`, {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        });

        if (!response.ok) throw new Error("Unable to fetch posts");

        const data = await response.json();

        const serverPosts = Array.isArray(data)
          ? data
          : Array.isArray(data?.posts)
          ? data.posts
          : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.data?.posts)
          ? data.data.posts
          : [];

        const mineFromServer = serverPosts.filter((post) => {
          const author =
            typeof post.author === "object" && post.author !== null
              ? post.author
              : {};

          const email = String(
            author.email ||
              post.authorEmail ||
              post.email ||
              post.user?.email ||
              ""
          ).trim().toLowerCase();

          const authorId = String(
            author._id ||
              author.id ||
              post.authorId ||
              post.userId ||
              post.user?._id ||
              post.user?.id ||
              ""
          );

          return (
            (email && email === myEmail) ||
            (myId && authorId && authorId === myId)
          );
        });

        const seen = new Set();

        const combined = [...mineFromServer, ...localPosts]
          .filter((post) => {
            const id = String(post._id || post.id || "");

            if (!id || id === "undefined") return false;
            if (deleted.includes(id) || seen.has(id)) return false;

            seen.add(id);
            return true;
          })
          .sort(
            (a, b) =>
              new Date(b.createdAt || 0) -
              new Date(a.createdAt || 0)
          );

        if (!cancelled) setMyPosts(combined);
      } catch (error) {
        console.error("Profile posts error:", error);

        const seen = new Set();

        const localMine = localPosts.filter((post) => {
          const id = String(post._id || post.id || "");

          if (!id || deleted.includes(id) || seen.has(id)) return false;

          seen.add(id);
          return true;
        });

        if (!cancelled) setMyPosts(localMine);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadMyPosts();

    return () => {
      cancelled = true;
    };
  }, [myEmail, myId]);

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];

    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please choose an image smaller than 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const newAvatar = reader.result;

      setSavingAvatar(true);

      try {
        const updatedUser = {
          ...user,
          avatar: newAvatar,
        };

        localStorage.setItem(
          `avatar_${user.email}`,
          newAvatar
        );

        localStorage.setItem(
          "blog_user",
          JSON.stringify(updatedUser)
        );

        onUpdateUser?.(updatedUser);
      } catch (error) {
        console.error("Avatar update failed:", error);
        alert("Unable to save this image. Try a smaller image.");
      } finally {
        setSavingAvatar(false);
      }
    };

    reader.onerror = () => {
      setSavingAvatar(false);
      alert("Unable to read this image.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleLogout = () => {
    onLogout?.();
    navigate("/signin");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this story?")) {
      return;
    }

    const idString = String(id);

    try {
      const existingDeleted = JSON.parse(
        localStorage.getItem(deletedKey) || "[]"
      );

      const deleted = Array.isArray(existingDeleted)
        ? existingDeleted
        : [];

      if (!deleted.map(String).includes(idString)) {
        localStorage.setItem(
          deletedKey,
          JSON.stringify([...deleted, idString])
        );
      }
    } catch {
      console.error("Unable to update deleted posts.");
    }

    try {
      const existing = JSON.parse(
        localStorage.getItem(myPostsKey) || "[]"
      );

      const local = Array.isArray(existing) ? existing : [];

      localStorage.setItem(
        myPostsKey,
        JSON.stringify(
          local.filter(
            (post) => String(post._id || post.id) !== idString
          )
        )
      );
    } catch {
      console.error("Unable to update local posts.");
    }

    setMyPosts((previous) =>
      previous.filter(
        (post) => String(post._id || post.id) !== idString
      )
    );

    if (!idString.startsWith("local-")) {
      try {
        const token = localStorage.getItem("token");

        if (token) {
          const response = await fetch(`${API}/posts/${idString}`, {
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
        console.error("Server delete failed:", error);
      }
    }
  };

  const openPost = (post) => {
    navigate(`/post/${post._id || post.id}`);
  };

  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#292721] px-5 sm:px-8 lg:px-14 py-10 md:py-16">

      <div className="max-w-7xl mx-auto">

        {/* Profile heading */}
        <div className="border-b border-[#ded8ce] pb-8 mb-10">
          <p className="text-[10px] uppercase tracking-[0.35em] text-[#a7834e] mb-3">
            Field Notes / Account
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl">
            Your space<span className="text-[#b18b54]">.</span>
          </h1>

          <p className="text-sm text-[#89847c] mt-3">
            Manage your profile and the stories you've shared.
          </p>
        </div>

        {/* Profile information */}
        <section className="bg-white border border-[#e9e4db] p-6 sm:p-8 md:p-10 mb-12">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-7">

            <div className="flex items-center gap-5 min-w-0">

              <div className="relative shrink-0">

                <img
                  src={avatar}
                  alt="Profile"
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-[#f1ece3]"
                />

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={savingAvatar}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#292721] text-white flex items-center justify-center hover:bg-[#a7834e] transition-colors"
                  aria-label="Change profile picture"
                >
                  ✎
                </button>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />

              </div>

              <div className="min-w-0">
                <h2 className="font-serif text-2xl sm:text-3xl truncate">
                  {user?.name || "Welcome"}
                </h2>

                <p className="text-sm text-[#89847c] mt-2 break-all">
                  {user?.email}
                </p>

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={savingAvatar}
                  className="text-xs text-[#a7834e] font-semibold mt-3 hover:underline"
                >
                  {savingAvatar ? "Saving..." : "Change photograph"}
                </button>
              </div>

            </div>

            <div className="flex flex-wrap gap-3">

              <Link
                to="/create"
                className="bg-[#292721] text-white px-6 py-3 text-xs uppercase tracking-widest hover:bg-[#a7834e] transition-colors"
              >
                + New story
              </Link>

              <button
                onClick={handleLogout}
                className="border border-[#ded8ce] px-6 py-3 text-xs uppercase tracking-widest hover:border-red-400 hover:text-red-600 transition-colors"
              >
                Logout
              </button>

            </div>

          </div>

        </section>

        {/* My stories */}
        <section>

          <div className="flex items-end justify-between border-b border-[#ded8ce] pb-5 mb-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#a7834e] mb-2">
                Your collection
              </p>

              <h2 className="font-serif text-3xl sm:text-4xl">
                My Stories
              </h2>
            </div>

            <span className="text-xs text-[#89847c]">
              {myPosts.length} {myPosts.length === 1 ? "story" : "stories"}
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-72 bg-[#eee9df] animate-pulse"
                />
              ))}
            </div>
          ) : myPosts.length === 0 ? (
            <div className="text-center py-20 bg-white border border-[#e9e4db]">

              <p className="font-serif text-3xl">
                Your story begins here.
              </p>

              <p className="text-sm text-[#89847c] mt-3">
                You haven't published any stories yet.
              </p>

              <Link
                to="/create"
                className="inline-block mt-7 bg-[#292721] text-white px-7 py-3 text-xs uppercase tracking-widest hover:bg-[#a7834e] transition-colors"
              >
                Write your first story
              </Link>

            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">

              {myPosts.map((post, index) => (
                <article
                  key={post._id || post.id || index}
                  onClick={() => openPost(post)}
                  className="group bg-white border border-[#e9e4db] overflow-hidden cursor-pointer hover:-translate-y-1 hover:shadow-xl transition-all duration-500"
                >

                  <div className="relative overflow-hidden `aspect-[16/10]` bg-[#eee9df]">

                    {post.image || post.imageUrl || post.coverImage ? (
                      <img
                        src={post.image || post.imageUrl || post.coverImage}
                        alt={post.title || "Article"}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="font-serif text-5xl text-[#b18b54]">
                          F.
                        </span>
                      </div>
                    )}

                  </div>

                  <div className="p-6">

                    <p className="text-[9px] uppercase tracking-[0.25em] text-[#a7834e] mb-3">
                      {post.category?.name ||
                        post.category ||
                        "Personal story"}
                    </p>

                    <h3 className="font-serif text-2xl leading-snug group-hover:text-[#a7834e] transition-colors line-clamp-2">
                      {post.title || "Untitled story"}
                    </h3>

                    <p className="text-sm text-[#89847c] leading-6 mt-3 line-clamp-3">
                      {post.excerpt || post.description || post.content || ""}
                    </p>

                    <div className="flex items-center justify-between border-t border-[#eee9df] mt-5 pt-4">

                      <span className="text-[10px] uppercase tracking-widest text-[#a7834e]">
                        Read story →
                      </span>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDelete(post._id || post.id);
                        }}
                        className="text-xs text-[#a49b90] hover:text-red-600 transition-colors"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                </article>
              ))}

            </div>
          )}

        </section>

      </div>

    </main>
  );
}
