import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Home from "./pages/home";
import Createblog from "./pages/createblog";
import Signup from "./pages/SignUp";
import Signin from "./pages/SignIn";
import Profile from "./components/profile";
import Header from "./components/header";
import BlogDetail from "./pages/BlogDetail";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// Make email always same - no Capital / space wahala
const normalizeUser = (u) => {
  if (!u) return u;
  const email = u.email ? String(u.email).trim().toLowerCase() : u.email;
  return { ...u, email };
};

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("blog_user");
    if (saved) {
      try {
        let parsed = normalizeUser(JSON.parse(saved));
        if (parsed?.email) {
          const savedAvatar = localStorage.getItem(`avatar_${parsed.email}`);
          if (savedAvatar) parsed = { ...parsed, avatar: savedAvatar };
        }
        setUser(parsed);
      } catch { localStorage.removeItem("blog_user"); }
    }
    setLoading(false);
  }, []);

  const login = (userData, token) => {
    if (userData) {
      let userWithAvatar = normalizeUser(userData);
      if (userWithAvatar.email) {
        const savedAvatar = localStorage.getItem(`avatar_${userWithAvatar.email}`);
        if (savedAvatar) userWithAvatar = { ...userWithAvatar, avatar: savedAvatar };
      }
      setUser(userWithAvatar);
      localStorage.setItem("blog_user", JSON.stringify(userWithAvatar));
    }
    if (token) localStorage.setItem("token", token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("blog_user");
    localStorage.removeItem("token");
    // IMPORTANT: We NO dey delete my_posts_* or deleted_posts here
    // So your posts go still dey when you login again
  };

  const updateUser = (updatedUser) => {
    const normalized = normalizeUser(updatedUser);
    setUser(normalized);
    localStorage.setItem("blog_user", JSON.stringify(normalized));
    if (normalized?.email && normalized?.avatar) {
      localStorage.setItem(`avatar_${normalized.email}`, normalized.avatar);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#e8eaee]">
      <p className="text-lg font-semibold animate-pulse">Loading your blog...</p>
    </div>
  );

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Header user={user} onLogout={logout} />
      <Routes>
        <Route path="/" element={<Home user={user} onLogout={logout} />} />
        <Route path="/post/:id" element={<BlogDetail user={user} />} />
        <Route path="/create" element={user ? <Createblog user={user} /> : <Navigate to="/signin" replace />} />
        <Route path="/profile" element={user ? <Profile user={user} onLogout={logout} onUpdateUser={updateUser} /> : <Navigate to="/signin" replace />} />
        <Route path="/signup" element={user ? <Navigate to="/profile" replace /> : <Signup onLogin={login} />} />
        <Route path="/signin" element={user ? <Navigate to="/profile" replace /> : <Signin onLogin={login} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}