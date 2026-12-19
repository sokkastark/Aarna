export type AppRoute = 'v1' | 'v2';
export type ModalKind = 'product' | 'cart' | 'order' | 'menu';

export interface AppHistoryState {
  aarna: 'exit-guard' | 'page' | 'modal';
  route?: AppRoute;
  section?: string;
  modal?: ModalKind;
  productId?: string;
  openedFromCart?: boolean;
}

export function isAppHistoryState(value: unknown): value is AppHistoryState {
  return (
    typeof value === 'object' &&
    value !== null &&
    'aarna' in value &&
    ((value as AppHistoryState).aarna === 'exit-guard' ||
      (value as AppHistoryState).aarna === 'page' ||
      (value as AppHistoryState).aarna === 'modal')
  );
}

export function isMobileOrStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(max-width: 767px)').matches ||
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function getCurrentRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') return 'v1';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/v2' || path.startsWith('/v2/') || hash === '#v2') {
    return 'v2';
  }
  return 'v1';
}

export function getCurrentSectionFromLocation(): string {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace(/^#/, '').trim();
  if (!hash || hash === 'v2' || hash === 'home') return 'home';
  return hash;
}

export function getCurrentHistoryContext(): { route: AppRoute; section: string } {
  if (typeof window === 'undefined') return { route: 'v1', section: 'home' };
  const state = window.history.state;
  if (isAppHistoryState(state) && state.route) {
    return {
      route: state.route,
      section: state.section || getCurrentSectionFromLocation(),
    };
  }
  return {
    route: getCurrentRouteFromLocation(),
    section: getCurrentSectionFromLocation(),
  };
}

export function buildUrl(route: AppRoute, section: string): string {
  const basePath = route === 'v2' ? '/v2' : '/';
  if (!section || section === 'home') return basePath;
  return `${basePath}#${section}`;
}
