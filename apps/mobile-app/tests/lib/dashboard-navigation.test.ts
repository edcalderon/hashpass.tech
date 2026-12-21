/// <reference types="jest" />

import {
  DASHBOARD_LANDING_ROUTE,
  isDashboardDockVisible,
  isMobileDashboardDockEnabled,
  navigateDashboardBrandToLanding,
} from '../../lib/dashboard-navigation';

describe('isDashboardDockVisible', () => {
  it.each([
    '/(shared)/dashboard',
    '/(shared)/dashboard/index',
    '/(shared)/dashboard/events',
    '/(shared)/dashboard/agents',
  ])('shows the native dock for primary route %s on a signed-in phone', (pathname) => {
    expect(isDashboardDockVisible(pathname, true, true, true)).toBe(true);
  });

  it('keeps the dock off desktop, tablet and guest routes', () => {
    expect(isDashboardDockVisible('/(shared)/dashboard/events', false, true, true)).toBe(false);
    expect(isDashboardDockVisible('/(shared)/dashboard/events', true, false, true)).toBe(false);
    expect(isDashboardDockVisible('/(shared)/dashboard/contacts', true, true, true)).toBe(false);
  });

  it('defaults the dock off and turns it on only for the explicit mobile flag', () => {
    expect(isMobileDashboardDockEnabled('false')).toBe(false);
    expect(isMobileDashboardDockEnabled('true')).toBe(true);
    expect(isDashboardDockVisible('/(shared)/dashboard/events', true, true, false)).toBe(false);
  });
});

describe('navigateDashboardBrandToLanding', () => {
  it('uses the authenticated Explore screen as the landing route', () => {
    expect(DASHBOARD_LANDING_ROUTE).toBe('/(shared)/dashboard/events');
  });

  it('closes the dashboard drawer and replaces the route with landing', () => {
    const closeDrawerAction = { type: 'CLOSE_DRAWER' };
    const navigation = { dispatch: jest.fn() };
    const router = { replace: jest.fn(), push: jest.fn() };
    const defer = (fn: () => void) => fn();

    navigateDashboardBrandToLanding({
      navigation,
      router,
      closeDrawerAction,
      defer,
    });

    expect(navigation.dispatch).toHaveBeenCalledWith(closeDrawerAction);
    expect(router.replace).toHaveBeenCalledWith(DASHBOARD_LANDING_ROUTE);
    expect(router.push).not.toHaveBeenCalled();
  });

  it('falls back to push when replace is unavailable', () => {
    const navigation = { dispatch: jest.fn() };
    const router = { push: jest.fn() };
    const defer = (fn: () => void) => fn();

    navigateDashboardBrandToLanding({
      navigation,
      router,
      closeDrawerAction: { type: 'CLOSE_DRAWER' },
      defer,
    });

    expect(router.push).toHaveBeenCalledWith(DASHBOARD_LANDING_ROUTE);
  });

  it('prefers the resilient closeDrawer callback over a raw dispatch', () => {
    const navigation = { dispatch: jest.fn() };
    const router = { replace: jest.fn() };
    const closeDrawer = jest.fn();
    const defer = (fn: () => void) => fn();

    navigateDashboardBrandToLanding({
      navigation,
      router,
      closeDrawerAction: { type: 'CLOSE_DRAWER' },
      closeDrawer,
      defer,
    });

    expect(closeDrawer).toHaveBeenCalled();
    expect(navigation.dispatch).not.toHaveBeenCalled();
    expect(router.replace).toHaveBeenCalledWith(DASHBOARD_LANDING_ROUTE);
  });

  it('defers the route replace by a macrotask so it never lands in the same tick as the close dispatch', () => {
    jest.useFakeTimers();
    try {
      const navigation = { dispatch: jest.fn() };
      const router = { replace: jest.fn() };

      navigateDashboardBrandToLanding({
        navigation,
        router,
        closeDrawerAction: { type: 'CLOSE_DRAWER' },
      });

      expect(navigation.dispatch).toHaveBeenCalled();
      expect(router.replace).not.toHaveBeenCalled();

      jest.runAllTimers();

      expect(router.replace).toHaveBeenCalledWith(DASHBOARD_LANDING_ROUTE);
    } finally {
      jest.useRealTimers();
    }
  });
});
