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

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("blog_user");
    if (saved) {
      try {
        let parsed = JSON.parse(saved);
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
      let userWithAvatar = userData;
      if (userData.email) {
        const savedAvatar = localStorage.getItem(`avatar_${userData.email}`);
        if (savedAvatar) userWithAvatar = { ...userData, avatar: savedAvatar };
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
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("blog_user", JSON.stringify(updatedUser));
    if (updatedUser?.email && updatedUser?.avatar) {
      localStorage.setItem(`avatar_${updatedUser.email}`, updatedUser.avatar);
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