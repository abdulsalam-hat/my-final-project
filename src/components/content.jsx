
import { useNavigate } from "react-router-dom";

export default function Content({ user, loading }) {
  const navigate = useNavigate();

  const handleCreateClick = () => {
    const token = localStorage.getItem("token");

    if (token || user) {
      navigate("/create");
    } else {
      navigate("/signin");
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#faf9f6] px-5 py-16 sm:py-20 md:py-24">

      {/* Decorative background details */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#a88752]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-3xl mx-auto text-center">

        {/* Eyebrow */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <span className="w-8 h-px bg-[#a88752]" />

          <span className="text-[10px] uppercase tracking-[0.35em] text-[#a88752] font-semibold">
            The Field Notes Journal
          </span>

          <span className="w-8 h-px bg-[#a88752]" />
        </div>

        {/* Main heading */}
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.1] text-[#292721]">
          Every great idea
          <br />
          <span className="italic text-[#a88752]">
            deserves a story.
          </span>
        </h1>

        {/* Description */}
        <p className="max-w-xl mx-auto text-sm sm:text-base leading-7 text-[#89847c] mt-6">
          A space for thoughtful perspectives, creative discoveries,
          practical guides and ideas worth sharing.
          Read something inspiring or publish a story of your own.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-9">

          <button
            onClick={handleCreateClick}
            className="w-full sm:w-auto px-8 py-4 bg-[#292721] text-[#faf9f6] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#a88752] transition-all duration-300 hover:-translate-y-1 shadow-lg"
          >
            {user ? "Write a story" : "Start writing"}
            <span className="ml-3">→</span>
          </button>

          <button
            onClick={() =>
              document.getElementById("journal")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="w-full sm:w-auto px-8 py-4 border border-[#ded8ce] text-[#625e57] text-xs uppercase tracking-[0.15em] font-semibold hover:border-[#a88752] hover:text-[#a88752] transition-all duration-300"
          >
            Explore stories
          </button>

        </div>

        {/* Loading indicator */}
        {loading && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <span className="w-4 h-4 border-2 border-[#ded8ce] border-t-[#a88752] rounded-full animate-spin" />

            <span className="text-xs text-[#89847c]">
              Preparing the journal...
            </span>
          </div>
        )}

        {/* Bottom decoration */}
        <div className="flex items-center justify-center gap-3 mt-12">
          <span className="w-1 h-1 rounded-full bg-[#a88752]" />
          <span className="w-12 h-px bg-[#ded8ce]" />
          <span className="text-[9px] uppercase tracking-[0.3em] text-[#aaa39a]">
            Read · Reflect · Create
          </span>
          <span className="w-12 h-px bg-[#ded8ce]" />
          <span className="w-1 h-1 rounded-full bg-[#a88752]" />
        </div>

      </div>
    </section>
  );
}
