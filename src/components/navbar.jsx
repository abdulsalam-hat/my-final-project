
import { useState } from "react";
import { Link } from "react-router-dom";
import BlogCard from "./blogcard";

export default function Navbar({ posts: apiPosts = [] }) {
  const categories = [
    "All",
    "Technology",
    "Design",
    "Productivity",
    "Tutorial",
    "Lifestyle",
  ];

  const [activeTag, setActiveTag] = useState("All");

  const allPosts = Array.isArray(apiPosts) ? apiPosts : [];

  // Convert category and tag values into consistent strings
  const normalize = (value) => {
    if (!value) return "";

    if (typeof value === "object") {
      return normalize(
        value.name ||
        value.label ||
        value.title ||
        value.slug
      );
    }

    return String(value)
      .toLowerCase()
      .trim()
      .replace(/[-_]/g, " ");
  };

  // Get all categories and tags attached to a post
  const getPostCategories = (post) => {
    const values = [
      post.category,
      post.categories,
      post.topic,
      post.tags,
    ];

    return values
      .flat(Infinity)
      .map(normalize)
      .filter(Boolean);
  };

  // Filter posts by selected category
  const filteredPosts =
    activeTag === "All"
      ? allPosts
      : allPosts.filter((post) => {
          const selected = normalize(activeTag);
          const postCategories = getPostCategories(post);

          return postCategories.some(
            (category) =>
              category === selected ||
              category.includes(selected) ||
              selected.includes(category)
          );
        });

  // Format dates
  const formatDate = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <section className="w-full py-12 md:py-16">

      {/* Section heading */}
      <div className="text-center mb-8">
        <p className="text-[10px] uppercase tracking-[0.35em] text-[#a88752] mb-3">
          Explore the journal
        </p>

        <h2 className="text-3xl md:text-4xl font-serif text-[#292721]">
          Browse by category
        </h2>

        <p className="text-sm text-[#89847c] mt-3">
          Discover stories, ideas and perspectives.
        </p>
      </div>

      {/* Category filters */}
      <div className="flex justify-start md:justify-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-hide">
        {categories.map((category) => {
          const count =
            category === "All"
              ? allPosts.length
              : allPosts.filter((post) =>
                  getPostCategories(post).some(
                    (item) =>
                      item === normalize(category) ||
                      item.includes(normalize(category)) ||
                      normalize(category).includes(item)
                  )
                ).length;

          const isActive = activeTag === category;

          return (
            <button
              key={category}
              onClick={() => setActiveTag(category)}
              className={`
                px-5 py-2.5 rounded-full whitespace-nowrap
                text-xs font-medium tracking-wide
                border transition-all duration-300
                ${
                  isActive
                    ? "bg-[#292721] text-[#f8f3e9] border-[#292721] shadow-lg"
                    : "bg-transparent text-[#625e57] border-[#ded8ce] hover:border-[#a88752] hover:text-[#8b6937]"
                }
              `}
            >
              {category}
              <span className="ml-2 opacity-60">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results heading */}
      <div className="flex items-center justify-between border-b border-[#ded8ce] pb-4 mb-7">
        <h3 className="font-serif text-xl text-[#292721]">
          {activeTag === "All" ? "Latest stories" : activeTag}
        </h3>

        <span className="text-[11px] tracking-wider text-[#89847c] uppercase">
          {filteredPosts.length} {filteredPosts.length === 1 ? "Story" : "Stories"}
        </span>
      </div>

      {/* Blog grid */}
      {filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredPosts.map((post) => {
            const id = post._id || post.id;

            const author =
              typeof post.author === "object"
                ? post.author?.name
                : post.author;

            const category =
              normalize(post.category) ||
              normalize(post.categories?.[0]) ||
              normalize(post.tags?.[0]) ||
              "Journal";

            return (
              <BlogCard
                key={id}
                post={{
                  ...post,
                  _id: id,
                  image: post.image,
                  category,
                  title: post.title || "Untitled story",
                  excerpt:
                    post.excerpt ||
                    post.description ||
                    post.content ||
                    "",
                  author: author || "You",
                  avatar:
                    post.author?.avatar ||
                    "https://i.pravatar.cc/100?img=12",
                  date: formatDate(post.createdAt || post.date),
                  readTime: post.readTime || "5 min read",
                  likes: post.likes || 0,
                  tags: post.tags || [],
                }}
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-[#ded8ce] rounded-2xl">
          <p className="font-serif text-2xl text-[#292721]">
            No stories yet
          </p>

          <p className="text-sm text-[#89847c] mt-2">
            There are currently no posts in this category.
          </p>

          <Link
            to="/create"
            className="inline-block mt-6 px-6 py-3 bg-[#292721] text-[#f8f3e9] rounded-full text-xs tracking-wider hover:bg-[#a88752] transition-colors"
          >
            Create a story
          </Link>
        </div>
      )}

    </section>
  );
}
