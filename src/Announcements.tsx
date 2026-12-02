import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Pin } from 'lucide-react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import studioMark from './studio-mark.svg';

type Post = {
  id: string;
  title: string;
  text: string;
  bodyFormat: 'markdown';
  publishedAt: string;
  updatedAt: string;
  category: string;
  pinned: boolean;
  status: 'published';
};

const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'America/Chicago',
});

function isPost(value: unknown): value is Post {
  if (!value || typeof value !== 'object') return false;

  const post = value as Record<string, unknown>;

  return (
    typeof post.id === 'string' &&
    /^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/.test(post.id) &&
    typeof post.title === 'string' &&
    post.title.trim().length > 0 &&
    typeof post.text === 'string' &&
    post.text.trim().length > 0 &&
    typeof post.category === 'string' &&
    typeof post.pinned === 'boolean' &&
    typeof post.publishedAt === 'string' &&
    Number.isFinite(Date.parse(post.publishedAt)) &&
    typeof post.updatedAt === 'string' &&
    Number.isFinite(Date.parse(post.updatedAt)) &&
    Date.parse(post.updatedAt) >= Date.parse(post.publishedAt) &&
    post.bodyFormat === 'markdown' &&
    post.status === 'published'
  );
}

function safeMarkdownUrl(url: string, key: string): string {
  const sanitized = defaultUrlTransform(url);

  if (!sanitized) return '';

  try {
    const parsed = new URL(sanitized, window.location.origin);

    if (parsed.username || parsed.password) return '';

    if (key === 'src') {
      if (
        parsed.origin !== window.location.origin ||
        !parsed.pathname.startsWith('/announcements/images/') ||
        !/\.(png|jpe?g|webp|gif|avif)$/i.test(parsed.pathname)
      ) {
        return '';
      }

      return parsed.pathname;
    }

    if (
      parsed.protocol !== 'https:' &&
      parsed.origin !== window.location.origin
    ) {
      return '';
    }

    return sanitized;
  } catch {
    return '';
  }
}

function PostCard({ post, href }: { post: Post; href?: string }) {
  const excerpt = post.text.length > 650
    ? post.text.slice(0, 650).trimEnd() + '…'
    : post.text;

  return (
    <article className="studio-post">
      {post.pinned && (
        <div className="studio-post-pin">
          <Pin size={15} aria-hidden="true" /> Pinned
        </div>
      )}

      <header className="studio-post-author">
        <img src={studioMark} width="46" height="46" alt="" />

        <div>
          <strong>GR Studios AI LLC</strong>

          <div className="studio-post-meta">
            <time dateTime={post.publishedAt}>
              {dateFormat.format(new Date(post.publishedAt))}
            </time>

            {Date.parse(post.updatedAt) > Date.parse(post.publishedAt) && (
              <span> · Edited</span>
            )}

            <span> · {post.category}</span>
          </div>
        </div>
      </header>

      {href
        ? <h2><a href={href}>{post.title}</a></h2>
        : <h1>{post.title}</h1>
      }

      <div className="announcement-body announcement-markdown">
        <ReactMarkdown
          skipHtml
          remarkPlugins={[remarkGfm]}
          urlTransform={safeMarkdownUrl}
          components={{
            img: ({ src, alt }) => src ? (
              <img
                className="studio-post-image"
                src={src}
                alt={alt || ''}
                loading={href ? 'lazy' : 'eager'}
                decoding="async"
              />
            ) : null,
            a: ({ href: link, children }) => link ? (
              <a href={link} rel="noopener noreferrer">
                {children}
              </a>
            ) : <span>{children}</span>,
            input: ({ checked }) => (
              <input
                type="checkbox"
                checked={Boolean(checked)}
                disabled
                readOnly
              />
            ),
          }}
        >
          {href ? excerpt : post.text}
        </ReactMarkdown>
      </div>

      {href && (
        <a className="announcement-link studio-post-link" href={href}>
          Open post <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
    </article>
  );
}

export default function Announcements({ basePath }: { basePath: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [officialContent, setOfficialContent] = useState('');
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  const selection = new URLSearchParams(window.location.search).get('post');
  const selected = selection
    ? posts.find(post => post.id === selection)
    : undefined;

  useEffect(() => {
    let disposed = false;
    let activeRequest: AbortController | null = null;

    async function loadPosts() {
      if (disposed || activeRequest) return;

      const controller = new AbortController();
      activeRequest = controller;

      const timeout = window.setTimeout(
        () => controller.abort(),
        15000
      );

      try {
        const response = await fetch('/announcements/posts.json', {
          method: 'GET',
          signal: controller.signal,
          cache: 'no-cache',
          credentials: 'omit',
          redirect: 'error',
          headers: {
            Accept: 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Announcement feed unavailable');
        }

        const officialResponse = await fetch(
          '/announcements/official.json',
          {
            signal: controller.signal,
            cache: 'no-cache',
            credentials: 'omit',
            redirect: 'error',
            headers: { Accept: 'application/json' },
          }
        );

        if (!officialResponse.ok) {
          throw new Error('Official announcement page unavailable');
        }

        const official = await officialResponse.json();

        if (
          !official ||
          typeof official.content !== 'string' ||
          !official.content.trim() ||
          official.content.length > 100000
        ) {
          throw new Error('Invalid official announcement content');
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data) || !data.every(isPost)) {
          throw new Error('Invalid announcement feed');
        }

        const ids = new Set(
          data.map(post => post.id.toLowerCase())
        );

        if (ids.size !== data.length) {
          throw new Error('Duplicate announcement identifiers');
        }

        if (disposed) return;

        setOfficialContent(official.content);
        setPosts(data);
        setState('ready');
      } catch {
        if (!disposed) setState('error');
      } finally {
        window.clearTimeout(timeout);

        if (activeRequest === controller) {
          activeRequest = null;
        }
      }
    }

    function refreshVisiblePosts() {
      if (document.visibilityState === 'visible') {
        void loadPosts();
      }
    }

    void loadPosts();

    const interval = window.setInterval(
      refreshVisiblePosts,
      60000
    );

    window.addEventListener('focus', refreshVisiblePosts);
    document.addEventListener('visibilitychange', refreshVisiblePosts);

    return () => {
      disposed = true;
      activeRequest?.abort();
      window.clearInterval(interval);

      window.removeEventListener('focus', refreshVisiblePosts);
      document.removeEventListener('visibilitychange', refreshVisiblePosts);
    };
  }, []);

  useEffect(() => {
    document.title =
      (selected?.title || 'Announcements') +
      ' | GR Studios AI LLC';
  }, [selected?.title]);

  return (
    <main className="announcement-page">
      {selection ? (
        <>
          <a className="announcement-link mb-5" href={basePath}>
            <ArrowLeft size={18} aria-hidden="true" />
            All announcements
          </a>

          {selected && <PostCard post={selected} />}

          {state === 'ready' && !selected && (
            <p role="status">This announcement is unavailable.</p>
          )}
        </>
      ) : (
        <>
          <header className="studio-feed-header">
            <h1>GR Studios AI LLC — Official Announcements</h1>
            <p>Studio news, project updates, and what’s coming next.</p>
          </header>

          {officialContent && (
            <section
              className="announcement-body announcement-markdown"
              aria-label="Official announcements"
            >
              <ReactMarkdown
                skipHtml
                remarkPlugins={[remarkGfm]}
                urlTransform={safeMarkdownUrl}
                components={{
                  img: () => null,
                  a: ({ href, children }) => href ? (
                    <a href={href} rel="noopener noreferrer">
                      {children}
                    </a>
                  ) : <span>{children}</span>,
                  input: ({ checked }) => (
                    <input
                      type="checkbox"
                      checked={Boolean(checked)}
                      disabled
                      readOnly
                    />
                  ),
                }}
              >
                {officialContent}
              </ReactMarkdown>
            </section>
          )}

          <ul className="studio-feed" aria-busy={state === 'loading'}>
            {posts.map(post => (
              <li key={post.id}>
                <PostCard
                  post={post}
                  href={
                    basePath +
                    (basePath.includes('?') ? '&post=' : '?post=') +
                    encodeURIComponent(post.id)
                  }
                />
              </li>
            ))}
          </ul>

          {state === 'ready' && !posts.length && !officialContent && (
            <p className="studio-feed-state">
              No announcements have been posted yet.
            </p>
          )}
        </>
      )}

      {state === 'loading' && (
        <p className="studio-feed-state" role="status">
          Fetching announcements…
        </p>
      )}

      {state === 'error' && (
        <p className="studio-feed-state" role="status">
          Announcements are temporarily unavailable.
          Please try again in a moment.
        </p>
      )}
    </main>
  );
}
