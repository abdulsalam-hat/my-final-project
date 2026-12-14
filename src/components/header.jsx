import { Link, NavLink, useNavigate } from "react-router-dom";

export default function Header({ user, onLogout }) {
  const navigate = useNavigate();
  const handleLogout = () => { localStorage.removeItem("token"); localStorage.removeItem("blog_user"); if (onLogout) onLogout(); navigate("/signin"); };
  const linkStyle = ({ isActive }) => `px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 ${isActive ? "bg-zinc-900 text-white shadow-md" : "text-gray-700 hover:bg-zinc-100 hover:text-zinc-900"}`;

  return (
    <header className="bg-white/95 backdrop-blur shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <Link to="/" className="font-bold text-lg whitespace-nowrap hover:text-zinc-700 transition-colors flex items-center gap-1"><span className="bg-zinc-900 text-white w-7 h-7 rounded-lg flex items-center justify-center text-sm">✍️</span>Blog</Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <NavLink to="/" className={linkStyle}>Home</NavLink>
          {user && <><NavLink to="/create" className={linkStyle}>+ Create</NavLink><NavLink to="/profile" className={linkStyle}>Profile</NavLink></>}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <img src={user.avatar || "https://i.pravatar.cc/100?img=12"} alt="" className="w-8 h-8 rounded-full object-cover hidden sm:block hover:ring-2 hover:ring-zinc-900 hover:scale-110 transition-all" />
              <span className="text-sm font-semibold hidden sm:block `max-w-80px` truncate">{user.name}</span>
              <button onClick={handleLogout} className="bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-sm font-semibold hover:bg-zinc-900 hover:text-white hover:scale-105 transition-all duration-300">Logout</button>
            </>
          ) : (
            <>
              <Link to="/signin" className="text-sm font-semibold px-3 py-1.5 rounded-full hover:bg-zinc-100 hover:text-zinc-900 transition-all">Sign In</Link>
              <Link to="/signup" className="bg-zinc-900 text-white px-3 py-1.5 rounded-full text-sm font-semibold hover:bg-black hover:scale-105 hover:shadow-[0_8px_20px_rgba(0,0,0,0.35)] transition-all duration-300">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}