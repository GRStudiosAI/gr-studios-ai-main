import { apiFetch } from "../../packages/api-client/index.mjs";
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Pin } from 'lucide-react';
import studioMark from './studio-mark.svg';

type Post = {
  id: string;
  title: string;
  text: string;
  publishedAt: string;
  updatedAt?: string;
  pinned: boolean;
  hasImage?: boolean;
  imageAlt?: string;
};

const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'America/Chicago',
});

function PostCard({ post, href }: { post: Post; href?: string }) {
  const excerpt = href && post.text.length > 650 ? post.text.slice(0, 650).trimEnd() + '…' : post.text;
  return (
    <article className="studio-post">
      {post.pinned && <div className="studio-post-pin"><Pin size={15} aria-hidden="true" /> Pinned</div>}
      <header className="studio-post-author">
        <img src={studioMark} width="46" height="46" alt="" />
        <div>
          <strong>GR Studios AI</strong>
          <div className="studio-post-meta">
            <time dateTime={post.publishedAt}>{dateFormat.format(new Date(post.publishedAt))}</time>
            {post.updatedAt && <span> · Edited</span>}
          </div>
        </div>
      </header>
      {href ? <h2><a href={href}>{post.title}</a></h2> : <h1>{post.title}</h1>}
      <p className="announcement-body">{excerpt}</p>
      {post.hasImage && <img
        className="studio-post-image"
        src={'/api/studio-announcements/' + encodeURIComponent(post.id) + '/image' + (post.updatedAt ? '?v=' + encodeURIComponent(post.updatedAt) : '')}
        alt={post.imageAlt || ''}
        loading={href ? 'lazy' : 'eager'}
        decoding="async"
      />}
      {href && <a className="announcement-link studio-post-link" href={href}>Open post <ArrowUpRight size={16} aria-hidden="true" /></a>}
    </article>
  );
}

export default function Announcements({ basePath }: { basePath: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const selection = new URLSearchParams(window.location.search).get('post');
  const selected = selection ? posts[0] : undefined;

  useEffect(() => {
    const controller = new AbortController();
    async function loadPosts() {
      try {
        const endpoint = '/api/studio-announcements' + (selection ? '/' + encodeURIComponent(selection) : '');
        const response = await apiFetch(endpoint, { signal: controller.signal });
        if (selection && response.status === 404) {
          setPosts([]);
          setState('ready');
          return;
        }
        if (!response.ok) throw new Error('Announcement feed unavailable');
        const data = await response.json();
        setPosts(selection ? [data] : data);
        setState('ready');
      } catch {
        if (!controller.signal.aborted) setState('error');
      }
    }
    void loadPosts();
    return () => controller.abort();
  }, [selection]);

  useEffect(() => {
    document.title = (selected?.title || 'Announcements') + ' | GR Studios AI';
  }, [selected?.title]);

  return (
    <main className="announcement-page">
      {selection ? (
        <>
          <a className="announcement-link mb-5" href={basePath}><ArrowLeft size={18} aria-hidden="true" /> All announcements</a>
          {selected && <PostCard post={selected} />}
          {state === 'ready' && !selected && <p role="status">This announcement is unavailable.</p>}
        </>
      ) : (
        <>
          <header className="studio-feed-header">
            <h1>Announcements</h1>
            <p>Studio news, project updates, and what’s coming next.</p>
          </header>
          <ul className="studio-feed" aria-busy={state === 'loading'}>
            {posts.map(post => (
              <li key={post.id}>
                <PostCard post={post} href={basePath + (basePath.includes('?') ? '&post=' : '?post=') + encodeURIComponent(post.id)} />
              </li>
            ))}
          </ul>
          {state === 'ready' && !posts.length && <p className="studio-feed-state">No announcements have been posted yet.</p>}
        </>
      )}
      {state === 'loading' && <p className="studio-feed-state" role="status">Fetching announcements…</p>}
      {state === 'error' && <p className="studio-feed-state" role="status">Announcements are temporarily unavailable. Please try again in a moment.</p>}
    </main>
  );
}
