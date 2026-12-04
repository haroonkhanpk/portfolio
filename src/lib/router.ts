import { useEffect, useState } from 'react';

const NAV_EVENT = 'studio:navigate';

export function navigate(to: string, options?: { replace?: boolean }) {
  if (typeof window === 'undefined') return;
  const target = to.startsWith('/') ? to : `/${to}`;
  const current = window.location.pathname + window.location.search + window.location.hash;

  if (current !== target) {
    if (options?.replace) {
      window.history.replaceState({}, '', target);
    } else {
      window.history.pushState({}, '', target);
    }
    window.dispatchEvent(new Event(NAV_EVENT));
  }

  const hashIndex = target.indexOf('#');
  if (hashIndex !== -1) {
    const id = target.slice(hashIndex + 1);
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function useLocationPath(): { pathname: string; search: string } {
  const [loc, setLoc] = useState(() => ({
    pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
    search: typeof window !== 'undefined' ? window.location.search : '',
  }));

  useEffect(() => {
    const update = () => {
      setLoc({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', update);
    window.addEventListener(NAV_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(NAV_EVENT, update);
    };
  }, []);

  return loc;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}
