import { useNavigate } from "react-router-dom";

export default function Content({ user, loading }) {
  const navigate = useNavigate();
  const handleCreateClick = () => {
    const token = localStorage.getItem("token");
    if (token || user) navigate("/create");
    else navigate("/signin");
  };
  return (
    <div className="text-center">
      <h1 className="text-[22px] sm:text-3xl font-bold leading-tight">Share your ideas with the world</h1>
      <p className="text-gray-500 text-[13px] sm:text-sm mt-2 leading-snug">Discover stories, guides, and tutorials from the community.<br />Start writing and publish your own post in minutes.</p>
      <button onClick={handleCreateClick} className="bg-zinc-900 text-white w-full py-2.5 sm:py-3 rounded-lg text-[12px] sm:text-sm font-bold mt-4 hover:bg-black hover:scale-[1.01] hover:shadow-[0_10px_30px_rgba(0,0,0,0.35)] active:scale-[0.99] transition-all duration-300">
        {user ? `CREATE A POST AS ${user.name?.toUpperCase()}` : "CREATE YOUR FIRST POST"}
      </button>
      {loading && <p className="text-gray-400 text-[12px] mt-4 animate-pulse">Loading posts...</p>}
    </div>
  );
}