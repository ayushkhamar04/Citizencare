import { Link, useParams } from 'react-router-dom';
import { getPostBySlug } from '../data/blogPosts';
import { ArrowLeft, Clock, Calendar, Tag, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);

  if (!post) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <div className="panel-card p-10 space-y-4">
          <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
            That article does not exist or has been archived.
          </p>
          <Link to="/blog" className="btn-primary">
            <ArrowLeft className="h-4 w-4" /> Back to Journal
          </Link>
        </div>
      </div>
    );
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(
        () => toast.success('Article link copied to clipboard'),
        () => toast.error('Could not copy link')
      );
    }
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
        <Link to="/blog" className="btn-secondary py-2 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Articles
        </Link>

        <button type="button" onClick={handleShare} className="btn-secondary py-2 text-xs">
          <Share2 className="h-3.5 w-3.5 text-teal-700" /> Share
        </button>
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 rounded-full border border-gov-200 bg-gov-50 px-3 py-1 font-semibold text-gov-800 dark:border-gov-800 dark:bg-gov-950/60 dark:text-gov-200">
            <Tag className="h-3 w-3" />
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(post.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Clock className="h-3.5 w-3.5" />
            {post.readMinutes} min read
          </span>
        </div>

        <h1 className="font-display text-3xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-4xl">
          {post.title}
        </h1>

        <p className="rounded-r-xl border-l-4 border-teal-600 bg-white px-5 py-3 text-base font-medium leading-relaxed text-slate-700 shadow-sm">
          {post.excerpt}
        </p>
      </header>

      <div className="panel-card p-6 sm:p-8">
        <div className="space-y-4 whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-200 sm:text-base">
          {post.body}
        </div>
      </div>
    </article>
  );
}
