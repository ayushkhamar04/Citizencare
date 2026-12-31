import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BLOG_POSTS } from '../data/blogPosts';
import { Newspaper, Clock, ArrowRight, Tag, Search, BookOpen } from 'lucide-react';

export default function BlogPage() {
  const [search, setSearch] = useState('');

  const filteredPosts = BLOG_POSTS.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.excerpt.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-8 dark:border-slate-800 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2.5">
          <div className="gov-badge">
            <Newspaper className="h-3.5 w-3.5 text-gov-700 dark:text-gov-300" />
            <span>CivicFix Journal &amp; Updates</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            Publications &amp; Guides
          </h1>
          <p className="max-w-xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            Notes on automated routing, duplicate detection, SLA transparency, and practical citizen guides.
          </p>
        </div>

        <div className="w-full md:w-72">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="form-input pl-10 py-2"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPosts.map((post) => (
          <Link
            key={post.slug}
            to={`/blog/${post.slug}`}
            className="group bento-card flex flex-col justify-between p-6"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 rounded-full border border-gov-200 bg-gov-50 px-2.5 py-0.5 font-semibold text-gov-800 dark:border-gov-800 dark:bg-gov-950/60 dark:text-gov-200">
                  <Tag className="h-3 w-3" />
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                  <Clock className="h-3 w-3" />
                  {post.readMinutes} min
                </span>
              </div>

              <h2 className="font-display text-lg font-bold text-slate-900 leading-snug group-hover:text-gov-700 dark:text-white dark:group-hover:text-gov-300 transition-colors line-clamp-2">
                {post.title}
              </h2>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                {post.excerpt}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <span>
                {new Date(post.date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              <span className="inline-flex items-center gap-1 text-teal-700 group-hover:text-teal-800 group-hover:translate-x-0.5 transition-transform">
                Read <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {filteredPosts.length === 0 && (
        <div className="panel-card p-12 text-center space-y-2">
          <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
          <p className="text-sm font-bold text-slate-900 dark:text-white">No matching articles found</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">Try a different keyword or clear the search filter.</p>
        </div>
      )}
    </div>
  );
}
