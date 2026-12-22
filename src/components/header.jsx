
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

export default function Header({ user, onLogout }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("blog_user");

    if (onLogout) onLogout();

    setMenuOpen(false);
    navigate("/signin");
  };

  const linkStyle = ({ isActive }) =>
    `relative px-4 py-2 text-xs font-medium tracking-wide transition-all duration-300 ${
      isActive
        ? "text-[#a88752]"
        : "text-[#625e57] hover:text-[#a88752]"
    }`;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#faf9f6]/95 backdrop-blur-xl border-b border-[#e8e2d8]">
      <div className="max-w-7xl mx-auto px-5 md:px-8">

        <div className="`h-[76px]` flex items-center justify-between">

          {/* Brand */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-3 group"
          >
            <span className="w-10 h-10 flex items-center justify-center bg-[#292721] text-[#f8f3e9] font-serif text-2xl rounded-sm group-hover:bg-[#a88752] transition-colors duration-300">
              F
            </span>

            <span>
              <span className="block font-serif text-xl tracking-wide text-[#292721]">
                Field Notes
              </span>
              <span className="block text-[8px] uppercase tracking-[0.3em] text-[#a88752]">
                Stories & Perspectives
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-5">
            <NavLink to="/" end className={linkStyle}>
              Home
            </NavLink>

            {user && (
              <>
                <NavLink to="/create" className={linkStyle}>
                  Write a story
                </NavLink>

                <NavLink to="/profile" className={linkStyle}>
                  My profile
                </NavLink>
              </>
            )}
          </nav>

          {/* Desktop Account Actions */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <div className="flex items-center gap-2">
                  <img
                    src={
                      user.avatar ||
                      "https://i.pravatar.cc/100?img=12"
                    }
                    alt="Profile"
                    className="w-9 h-9 rounded-full object-cover border border-[#ded8ce]"
                  />

                  <span className="text-xs font-medium text-[#292721] `max-w-[120px]` truncate">
                    {user.name || "Writer"}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="text-xs text-[#89847c] hover:text-red-600 transition-colors"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="text-xs font-medium text-[#625e57] hover:text-[#a88752] transition-colors"
                >
                  Sign in
                </Link>

                <Link
                  to="/signup"
                  className="px-5 py-2.5 bg-[#292721] text-[#f8f3e9] text-xs tracking-wide hover:bg-[#a88752] transition-all duration-300"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 border border-[#ded8ce] rounded-sm"
          >
            <span
              className={`w-5 h-px bg-[#292721] transition-all ${
                menuOpen ? "`translate-y-[4px]` rotate-45" : ""
              }`}
            />
            <span
              className={`w-5 h-px bg-[#292721] transition-all ${
                menuOpen ? "`-translate-y-[3px]` -rotate-45" : ""
              }`}
            />
          </button>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            menuOpen
              ? "max-h-96 opacity-100 pb-5"
              : "max-h-0 opacity-0"
          }`}
        >
          <nav className="flex flex-col border-t border-[#e8e2d8] pt-4 gap-2">

            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={linkStyle}
            >
              Home
            </NavLink>

            {user ? (
              <>
                <NavLink
                  to="/create"
                  onClick={closeMenu}
                  className={linkStyle}
                >
                  Write a story
                </NavLink>

                <NavLink
                  to="/profile"
                  onClick={closeMenu}
                  className={linkStyle}
                >
                  My profile
                </NavLink>

                <button
                  onClick={handleLogout}
                  className="text-left px-4 py-2 text-xs text-red-600 font-medium"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signin"
                  onClick={closeMenu}
                  className="px-4 py-2 text-xs text-[#625e57]"
                >
                  Sign in
                </Link>

                <Link
                  to="/signup"
                  onClick={closeMenu}
                  className="mx-4 mt-2 text-center py-3 bg-[#292721] text-[#f8f3e9] text-xs"
                >
                  Get started
                </Link>
              </>
            )}
          </nav>
        </div>

      </div>
    </header>
  );
}
