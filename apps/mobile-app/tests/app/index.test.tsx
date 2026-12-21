import React from 'react';
import { act, create } from 'react-test-renderer';
import Index from '../../app/index';

let mockAuth: {
  isLoading: boolean;
  isLoggedIn: boolean;
  user: { id: string } | null;
} = { isLoading: false, isLoggedIn: true, user: { id: 'user-1' } };

jest.mock('expo-router', () => ({ Redirect: 'Redirect' }));
jest.mock('../../hooks/useAuth', () => ({ useAuth: () => mockAuth }));
jest.mock('../../components/LoadingScreen', () => 'LoadingScreen');
jest.mock('../../lib/build-stamp', () => ({ getStartupStamp: () => 'test' }));
jest.mock('../../i18n/i18n', () => ({ useTranslation: () => ({ t: () => 'Opening HASHPASS' }) }));

beforeEach(() => {
  mockAuth = { isLoading: false, isLoggedIn: true, user: { id: 'user-1' } };
});

it('opens authenticated users in Explore on cold start', () => {
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<Index />); });
  expect(view.root.findByType('Redirect' as never).props.href).toBe('/(shared)/dashboard/events');
  act(() => view.unmount());
});

it('keeps signed-out users on the public landing page', () => {
  mockAuth = { isLoading: false, isLoggedIn: false, user: null };
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<Index />); });
  expect(view.root.findByType('Redirect' as never).props.href).toBe('/home');
  act(() => view.unmount());
});
