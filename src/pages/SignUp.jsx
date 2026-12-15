import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Signup({ onLogin }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password) {
      return setError("Fill all fields");
    }

    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const res = await fetch(
        "https://field-notes-staging.up.railway.app/api/v1/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), email: cleanEmail, password }),
        }
      );

      const data = await res.json().catch(() => ({}));
      console.log(data);

      if (!res.ok) {
        // If email don exist before, no create new empty account - tell am to login
        const msg = data.message || data.error || "Signup failed";
        if (msg.toLowerCase().includes("exist") || msg.toLowerCase().includes("already") || msg.toLowerCase().includes("taken")) {
          return setError("This email already get account. Please Login instead - your old posts still dey.");
        }
        return setError(msg);
      }

      const token = data.token || data.accessToken || data.data?.token;
      if (!token) {
        setError("Signup worked but no token returned from API");
        return;
      }

      // Build user object - same as SignIn
      const apiUser = data.user || data.data?.user || {};
      const userId = apiUser._id || apiUser.id;
      const finalEmail = apiUser.email ? apiUser.email.trim().toLowerCase() : cleanEmail;
      const savedAvatar = localStorage.getItem(`avatar_${finalEmail}`);

      const userToSave = {
        name: apiUser.name || name,
        email: finalEmail,
        avatar: apiUser.avatar || apiUser.profilePic || savedAvatar || "https://i.pravatar.cc/100?img=12",
        bio: apiUser.bio || "",
        _id: userId, // FIX: save _id
        id: userId,  // FIX: save id too
      };

      // FIX 1: Clean old global leak - so previous user data no follow new user
      localStorage.removeItem("deleted_posts");
      localStorage.removeItem("my_posts");
      localStorage.removeItem("blog_posts");
      localStorage.removeItem("posts");
      localStorage.removeItem("all_posts");

      localStorage.setItem("token", token);

      // FIX 2: Save avatar per-email too, so Profile go see am after refresh
      if (userToSave.avatar) localStorage.setItem(`avatar_${finalEmail}`, userToSave.avatar);

      // ✅ MUST match App.jsx key: "blog_user"
      localStorage.setItem("blog_user", JSON.stringify(userToSave));

      // ✅ Tell App.jsx we are logged in
      if (onLogin) onLogin(userToSave);

      // ✅ Go to profile, not /create
      navigate("/profile", { replace: true });
    } catch (err) {
      console.error("Signup error:", err);
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#e8eaee] p-5 font-sans flex justify-center items-center">
      <div className="bg-white w-full max-w-400px p-7 rounded-2xl shadow-xl">
        <h1 className="text-[22px] font-bold mt-3 text-center">
          Create your account
        </h1>
        <p className="text-gray-500 text-[13px] text-center mt-1 mb-5">
          Sign up to start writing
        </p>

        <form onSubmit={handleSignup}>
          <label className="block text-[13px] font-bold mb-1.5">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full p-3 border border-gray-300 rounded-lg outline-none mb-4"
          />

          <label className="block text-[13px] font-bold mb-1.5">Email</label>
          <input
            type="email"
            value={email}
            autoComplete="username"
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="w-full p-3 border border-gray-300 rounded-lg outline-none mb-4"
          />

          <label className="block text-[13px] font-bold mb-1.5">Password</label>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full p-3 border border-gray-300 rounded-lg outline-none mb-4"
          />

          {error && <p className="text-red-500 text-[13px] mb-3">{error}</p>}

          <button
            disabled={loading}
            className="w-full bg-black text-white p-3 rounded-lg text-[13px] font-bold disabled:opacity-60"
          >
            {loading ? "Please wait..." : "SIGN UP"}
          </button>
        </form>

        <p className="text-center text-[13px] text-gray-500 mt-4">
          Already have account?{" "}
          <Link to="/signin" className="text-black font-bold underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}