import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AppRoute,
  AppHistoryState,
  isAppHistoryState,
  isMobileOrStandalone,
  getCurrentSectionFromLocation,
  buildUrl,
} from '../utils/appHistory';

interface UseAppHistoryOptions {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  applyPopStateOverlay: (state: AppHistoryState | null) => void;
}

export function useAppHistory({
  route,
  setRoute,
  applyPopStateOverlay,
}: UseAppHistoryOptions) {
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [exitBlocked, setExitBlocked] = useState(false);
  const routeRef = useRef<AppRoute>(route);
  const isExitingRef = useRef(false);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  const scrollToSection = useCallback((section: string, delayed = false) => {
    const runScroll = () => {
      if (!section || section === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.getElementById(section);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    };

    if (delayed) {
      window.setTimeout(runScroll, 60);
    } else {
      runScroll();
    }
  }, []);

  const navigateToSection = useCallback(
    (section: string) => {
      const normalized = !section || section === 'v2' ? 'home' : section;
      const currentRoute = routeRef.current;
      const nextUrl = buildUrl(currentRoute, normalized);
      const currentState = window.history.state;

      const isSamePage =
        isAppHistoryState(currentState) &&
        currentState.aarna === 'page' &&
        currentState.route === currentRoute &&
        currentState.section === normalized;

      if (!isSamePage) {
        const nextState: AppHistoryState = {
          aarna: 'page',
          route: currentRoute,
          section: normalized,
        };
        window.history.pushState(nextState, '', nextUrl);
      }

      scrollToSection(normalized);
    },
    [scrollToSection]
  );

  const navigateToRoute = useCallback(
    (newRoute: AppRoute) => {
      setRoute(newRoute);
      routeRef.current = newRoute;
      const nextUrl = buildUrl(newRoute, 'home');
      const nextState: AppHistoryState = {
        aarna: 'page',
        route: newRoute,
        section: 'home',
      };
      window.history.pushState(nextState, '', nextUrl);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setRoute]
  );

  const cancelExit = useCallback(() => {
    setShowExitConfirm(false);
    setExitBlocked(false);

    // Re-push Home inside the user's tap gesture so Chrome won't treat it as skippable
    const currentState = window.history.state;
    if (isAppHistoryState(currentState) && currentState.aarna === 'exit-guard') {
      const homeState: AppHistoryState = {
        aarna: 'page',
        route: routeRef.current,
        section: 'home',
      };
      window.history.pushState(homeState, '', buildUrl(routeRef.current, 'home'));
    }
  }, []);

  const confirmExit = useCallback(() => {
    isExitingRef.current = true;
    const currentState = window.history.state;

    // We are already sitting on exit-guard (or root if no guard exists):
    // go back 1 step instead of -2 so browsers actually navigate back cleanly.
    const stepsBack =
      isAppHistoryState(currentState) && currentState.aarna === 'exit-guard'
        ? -1
        : -2;

    if (stepsBack === -1) {
      window.history.back();
    } else {
      window.history.go(stepsBack);
    }

    // Fallback for installed PWAs / direct new tabs with no previous browser page
    window.setTimeout(() => {
      if (document.visibilityState === 'visible') {
        try {
          window.close();
        } catch {
          // Browsers block window.close() on user-opened tabs
        }
      }

      // If still visible after attempting back + close, inform the user clearly
      window.setTimeout(() => {
        isExitingRef.current = false;
        if (document.visibilityState === 'visible') {
          setExitBlocked(true);
        } else {
          setShowExitConfirm(false);
        }
      }, 200);
    }, 150);
  }, []);

  useEffect(() => {
    // Initialize history stack with exit-guard sentinel on mobile / standalone PWA
    if (!isAppHistoryState(window.history.state)) {
      const initialRoute = routeRef.current;
      const initialSection = getCurrentSectionFromLocation();
      const initialUrl = buildUrl(initialRoute, initialSection);

      if (isMobileOrStandalone()) {
        const guardState: AppHistoryState = {
          aarna: 'exit-guard',
          route: initialRoute,
          section: 'home',
        };
        window.history.replaceState(guardState, '', buildUrl(initialRoute, 'home'));

        const rootState: AppHistoryState = {
          aarna: 'page',
          route: initialRoute,
          section: initialSection,
        };
        window.history.pushState(rootState, '', initialUrl);
      } else {
        const rootState: AppHistoryState = {
          aarna: 'page',
          route: initialRoute,
          section: initialSection,
        };
        window.history.replaceState(rootState, '', initialUrl);
      }
    }

    const handlePopState = (event: PopStateEvent) => {
      if (isExitingRef.current) return;

      const state = event.state;

      // Mobile Back pressed from Home -> land on exit-guard and open Exit popup.
      // Do NOT call pushState inside popstate (Chrome treats non-gesture pushState as skippable).
      // Pressing Back again naturally exits; tapping Stay re-pushes Home.
      if (isAppHistoryState(state) && state.aarna === 'exit-guard') {
        applyPopStateOverlay(null);
        setExitBlocked(false);
        setShowExitConfirm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setShowExitConfirm(false);
      setExitBlocked(false);

      const targetState = isAppHistoryState(state) ? state : null;
      const targetRoute = targetState?.route || routeRef.current;
      const routeChanged = targetRoute !== routeRef.current;

      if (routeChanged) {
        routeRef.current = targetRoute;
        setRoute(targetRoute);
      }

      applyPopStateOverlay(targetState);

      if (!targetState || targetState.aarna === 'page') {
        const targetSection = targetState?.section || getCurrentSectionFromLocation();
        scrollToSection(targetSection, routeChanged);
      }
    };

    // Intercept in-page anchor clicks so all header/hero/footer links push proper history entries
    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;

      const section = href.slice(1).trim();
      if (!section || section === 'v2' || section === 'home') {
        event.preventDefault();
        navigateToSection('home');
        return;
      }

      if (document.getElementById(section)) {
        event.preventDefault();
        navigateToSection(section);
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleAnchorClick);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleAnchorClick);
    };
  }, [applyPopStateOverlay, navigateToSection, scrollToSection, setRoute]);

  return {
    showExitConfirm,
    exitBlocked,
    confirmExit,
    cancelExit,
    navigateToSection,
    navigateToRoute,
  };
}
