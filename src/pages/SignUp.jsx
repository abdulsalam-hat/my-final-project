import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Signup({ onLogin }) {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Your password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();

      const res = await fetch(
        "https://field-notes-staging.up.railway.app/api/v1/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: cleanEmail,
            password,
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg = data.message || data.error || "Signup failed.";

        if (
          msg.toLowerCase().includes("exist") ||
          msg.toLowerCase().includes("already") ||
          msg.toLowerCase().includes("taken")
        ) {
          setError(
            "This email already has an account. Please sign in instead."
          );
        } else {
          setError(msg);
        }

        return;
      }

      const token =
        data.token || data.accessToken || data.data?.token;

      if (!token) {
        setError("Account created, but no authentication token was returned. Please sign in.");
        return;
      }

      const apiUser = data.user || data.data?.user || {};
      const userId = apiUser._id || apiUser.id;

      const finalEmail = (
        apiUser.email || cleanEmail
      ).trim().toLowerCase();

      const savedAvatar = localStorage.getItem(
        `avatar_${finalEmail}`
      );

      const userToSave = {
        name: apiUser.name || apiUser.username || name.trim(),
        email: finalEmail,
        avatar:
          apiUser.avatar ||
          apiUser.profilePic ||
          savedAvatar ||
          "https://i.pravatar.cc/100?img=12",
        bio: apiUser.bio || "",
        _id: userId,
        id: userId,
      };

      // Save authentication details without clearing existing posts.
      localStorage.setItem("token", token);
      localStorage.setItem("blog_user", JSON.stringify(userToSave));

      if (userToSave.avatar) {
        localStorage.setItem(
          `avatar_${finalEmail}`,
          userToSave.avatar
        );
      }

      if (onLogin) {
        onLogin(userToSave);
      }

      navigate("/profile", { replace: true });

    } catch (err) {
      console.error("Signup error:", err);
      setError("Something went wrong. Check your internet and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-5 py-12 relative overflow-hidden">

      {/* Background decoration */}
      <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-[#EDE5D8]/50 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-[#EDE5D8]/40 blur-3xl" />

      <div className="relative w-full max-w-6xl grid md:grid-cols-2 bg-white rounded-2xl overflow-hidden shadow-[0_20px_70px_rgba(41,39,33,0.08)] border border-[#E9E3D9]">

        {/* Left editorial panel */}
        <section className="hidden md:flex flex-col justify-between bg-[#292721] text-[#FAF9F6] p-12 lg:p-16 `min-h-[700px]`">

          <Link to="/" className="flex items-center gap-3 w-fit">
            <span className="w-10 h-10 rounded-full border border-[#A88752] flex items-center justify-center font-serif text-xl text-[#C7AA79]">
              F
            </span>

            <span className="font-serif text-2xl tracking-wide">
              Field Notes
            </span>
          </Link>

          <div className="max-w-md">
            <span className="text-[#C7AA79] uppercase tracking-[0.3em] text-xs">
              Your story starts here
            </span>

            <h1 className="font-serif text-5xl lg:text-6xl leading-[1.12] mt-6">
              Give your ideas a place to live.
            </h1>

            <p className="text-[#C8C3B9] leading-8 mt-7 text-sm lg:text-base">
              Join a creative space built for thinkers, writers and
              curious minds. Share your perspective and discover
              stories worth reading.
            </p>

            <div className="w-16 h-px bg-[#A88752] mt-10" />

            <p className="text-[#C8C3B9] text-sm mt-5 italic font-serif">
              Every voice has a story.
            </p>
          </div>

          <p className="text-xs text-[#89847C]">
            © {new Date().getFullYear()} Field Notes. All rights reserved.
          </p>
        </section>

        {/* Signup form */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-16">

          <div className="w-full max-w-md">

            {/* Mobile logo */}
            <Link
              to="/"
              className="md:hidden flex items-center gap-3 mb-12"
            >
              <span className="w-10 h-10 rounded-full bg-[#292721] text-[#C7AA79] flex items-center justify-center font-serif text-xl">
                F
              </span>

              <span className="font-serif text-2xl text-[#292721]">
                Field Notes
              </span>
            </Link>

            <div className="mb-9">
              <span className="text-[#A88752] uppercase tracking-[0.25em] text-xs font-semibold">
                Join our community
              </span>

              <h2 className="font-serif text-4xl text-[#292721] mt-4">
                Create account.
              </h2>

              <p className="text-[#89847C] text-sm mt-3 leading-6">
                Start your journey with Field Notes.
                Create, publish and share your stories.
              </p>
            </div>

            <form onSubmit={handleSignup} className="space-y-5">

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-[#292721] mb-2">
                  Full name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className="w-full px-4 py-3.5 rounded-lg border border-[#E9E3D9] bg-[#FAF9F6] text-[#292721] placeholder:text-[#B1ABA1] outline-none transition-all focus:border-[#A88752] focus:ring-2 focus:ring-[#A88752]/10"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-[#292721] mb-2">
                  Email address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full px-4 py-3.5 rounded-lg border border-[#E9E3D9] bg-[#FAF9F6] text-[#292721] placeholder:text-[#B1ABA1] outline-none transition-all focus:border-[#A88752] focus:ring-2 focus:ring-[#A88752]/10"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-[#292721] mb-2">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    required
                    className="w-full px-4 py-3.5 pr-20 rounded-lg border border-[#E9E3D9] bg-[#FAF9F6] text-[#292721] placeholder:text-[#B1ABA1] outline-none transition-all focus:border-[#A88752] focus:ring-2 focus:ring-[#A88752]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-[#A88752] hover:text-[#292721] transition"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <p className="text-xs text-[#A9A398] mt-2">
                  Use at least 6 characters.
                </p>
              </div>

              {/* Error message */}
              {error && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-100 text-red-700 text-sm p-4 rounded-lg"
                >
                  {error}
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-[#292721] hover:bg-[#A88752] text-white py-4 rounded-lg font-medium tracking-wide transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-[#292721]/10"
              >
                {loading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating your account...
                  </>
                ) : (
                  <>
                    Create your account
                    <span>→</span>
                  </>
                )}
              </button>

            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px bg-[#E9E3D9]" />

              <span className="text-xs text-[#A9A398]">
                ALREADY A MEMBER?
              </span>

              <div className="flex-1 h-px bg-[#E9E3D9]" />
            </div>

            <p className="text-center text-sm text-[#89847C]">
              Already have an account?{" "}
              <Link
                to="/signin"
                className="text-[#A88752] font-semibold hover:text-[#292721] transition-colors"
              >
                Sign in
              </Link>
            </p>

            <Link
              to="/"
              className="block text-center text-xs text-[#A9A398] hover:text-[#A88752] mt-8 transition-colors"
            >
              ← Back to homepage
            </Link>

          </div>
        </section>
      </div>
    </main>
  );
}