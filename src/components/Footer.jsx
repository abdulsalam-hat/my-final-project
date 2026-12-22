
import { Link } from "react-router-dom";

export default function Footer() {
  const year = new Date().getFullYear();

  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "Create Article", path: "/create" },
    { name: "My Profile", path: "/profile" },
    { name: "Sign In", path: "/signin" },
  ];

  return (
    <footer className="bg-[#201f1b] text-[#f5f0e8] mt-20">

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-16 md:py-20">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12 lg:gap-16">

          {/* Brand */}
          <div>

            <Link to="/" className="inline-flex items-center gap-3 group">

              <div className="
                w-11 h-11
                border border-[#b18b54]
                flex items-center justify-center
                transition-colors duration-300
                group-hover:bg-[#b18b54]
              ">
                <span className="
                  font-serif text-xl
                  text-[#c5a46d]
                  group-hover:text-[#201f1b]
                  transition-colors
                ">
                  F.
                </span>
              </div>

              <span className="font-serif text-2xl tracking-tight">
                Field Notes
                <span className="text-[#b18b54]">.</span>
              </span>

            </Link>

            <p className="
              text-[#aaa39a]
              text-sm leading-8
              max-w-sm mt-6
            ">
              A space for ideas, stories, knowledge and inspiration.
              Read, write and share your thoughts with the world.
            </p>

            <p className="
              text-[10px] uppercase
              tracking-[0.3em]
              text-[#b18b54] mt-7
            ">
              Stories worth sharing.
            </p>

          </div>

          {/* Quick links */}
          <div>

            <h3 className="
              font-serif text-xl
              text-[#f5f0e8] mb-7
            ">
              Explore
            </h3>

            <div className="flex flex-col gap-5">

              {quickLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="
                    w-fit text-sm
                    text-[#aaa39a]
                    hover:text-[#c5a46d]
                    hover:translate-x-1
                    transition-all duration-300
                  "
                >
                  {link.name}
                </Link>
              ))}

            </div>

          </div>

          {/* Contact */}
          <div>

            <h3 className="
              font-serif text-xl
              text-[#f5f0e8] mb-7
            ">
              Stay Connected
            </h3>

            <p className="
              text-[#aaa39a]
              text-sm leading-8
              max-w-sm
            ">
              Have something to share or a question?
              We'd love to hear from you.
            </p>

            <a
              href="mailto:your-email@example.com"
              className="
                inline-flex items-center gap-3
                mt-7
                text-[#c5a46d]
                text-[11px] uppercase
                tracking-[0.2em]
                font-semibold
                group
              "
            >
              Get in touch

              <span className="
                transition-transform duration-300
                group-hover:translate-x-2
              ">
                →
              </span>

            </a>

            <div className="
              w-12 h-px
              bg-[#b18b54]
              mt-5
            " />

          </div>

        </div>

        {/* Decorative divider */}
        <div className="
          border-t border-white/10
          mt-16 pt-8
        ">

          <div className="
            flex flex-col
            md:flex-row
            items-center
            justify-between
            gap-5
          ">

            <p className="
              text-[#898278]
              text-xs text-center
            ">
              © {year} Field Notes. All rights reserved.
            </p>

            <p className="
              text-[#898278]
              text-xs text-center
            ">
              Built with passion and creativity.
            </p>

            <Link
              to="/"
              className="
                text-[#c5a46d]
                text-[10px] uppercase
                tracking-[0.2em]
                hover:text-[#f5f0e8]
                transition-colors
              "
            >
              Back to top ↑
            </Link>

          </div>

        </div>

      </div>

    </footer>
  );
}
