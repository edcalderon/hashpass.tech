// Explore is the signed-in landing surface. Keep the brand action in the
// authenticated drawer there instead of sending users back to the public home.
export const DASHBOARD_LANDING_ROUTE = '/(shared)/dashboard/events' as const;

const DASHBOARD_DOCK_ROUTES = [
  '/dashboard',
  '/dashboard/index',
  '/dashboard/events',
  '/dashboard/agents',
] as const;

export const isMobileDashboardDockEnabled = (
  flag = process.env.EXPO_PUBLIC_MOBILE_DASHBOARD_DOCK_ENABLED,
): boolean => flag?.trim().toLowerCase() === 'true';

export const isDashboardDockVisible = (
  pathname: string,
  isMobile: boolean,
  isLoggedIn: boolean,
  dockEnabled = isMobileDashboardDockEnabled(),
): boolean => {
  if (!dockEnabled || !isMobile || !isLoggedIn) return false;
  const normalizedPath = pathname.replace(/\/+$/, '');
  return DASHBOARD_DOCK_ROUTES.some((route) => normalizedPath.endsWith(route));
};

type DashboardRouter = {
  replace?: (route: typeof DASHBOARD_LANDING_ROUTE) => void;
  push?: (route: typeof DASHBOARD_LANDING_ROUTE) => void;
};

type DashboardDrawerNavigation = {
  dispatch?: (action: unknown) => void;
};

export const navigateDashboardBrandToLanding = ({
  navigation,
  router,
  closeDrawerAction,
  closeDrawer,
  defer = (fn: () => void) => setTimeout(fn, 0),
}: {
  navigation?: DashboardDrawerNavigation | null;
  router: DashboardRouter;
  closeDrawerAction: unknown;
  // Prefer the app's resilient imperative close path (DrawerOpenControlRef /
  // setDrawerOpen in dashboard/_layout.tsx) over a raw navigation.dispatch()
  // of closeDrawerAction -- see the DrawerOpenControlRef comment there for
  // why a raw dispatch is the less reliable path. closeDrawerAction is kept
  // as the fallback for callers that don't have that ref wired up.
  closeDrawer?: () => void;
  // Exposed for tests. Real callers get a real macrotask deferral.
  defer?: (fn: () => void) => void;
}) => {
  if (closeDrawer) {
    closeDrawer();
  } else {
    navigation?.dispatch?.(closeDrawerAction);
  }

  // router.replace() tears down the whole Drawer navigator's screen tree to
  // mount the landing screen. Doing that in the same tick as the close-drawer
  // action above races the drawer's own in-flight native view-tree mutation
  // (the close spring hasn't committed yet) against expo-router's route
  // replace, and crashes Fabric with "addViewAt: failed to insert view ...
  // The specified child already has a parent" -- the same class of bug as
  // the documented rapid burger/X toggle crash (see
  // native-auth-dashboard-crash-handoff.md and
  // project_swipe_close_pr99_and_rapid_toggle_crash memory). Deferring one
  // macrotask lets the close transition start and the dispatch settle before
  // the screen tree is torn down.
  defer(() => {
    if (typeof router.replace === 'function') {
      router.replace(DASHBOARD_LANDING_ROUTE);
      return;
    }

    router.push?.(DASHBOARD_LANDING_ROUTE);
  });
};
