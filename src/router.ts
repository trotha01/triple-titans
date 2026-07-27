import { useCallback, useEffect, useState } from 'react';

export type Route = '/' | '/titans' | '/disco';

const ROUTES: string[] = ['/', '/titans', '/disco'];

function normalize(path: string): Route {
  return (ROUTES.includes(path) ? path : '/') as Route;
}

/**
 * The whole router. Netlify already rewrites every path to index.html
 * (netlify.toml), so deep links land here and pick their screen from the
 * pathname — no dependency needed for three routes.
 */
export function useRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(() => normalize(window.location.pathname));

  useEffect(() => {
    const onPop = () => setRoute(normalize(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((r: Route) => {
    if (r !== window.location.pathname) window.history.pushState(null, '', r);
    setRoute(r);
  }, []);

  return [route, navigate];
}
