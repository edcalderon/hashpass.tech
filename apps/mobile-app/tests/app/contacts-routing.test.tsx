import React from 'react';
import { act, create } from 'react-test-renderer';
import ContactsPage from '../../app/contacts';
import DashboardContacts from '../../app/(shared)/dashboard/contacts';

jest.mock('../../components/contacts/ContactsScreen', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) =>
    require('react').createElement('ContactsScreen', props),
}));

it('uses one Contacts screen with standalone safe areas only on the top-level route', () => {
  let standalone!: ReturnType<typeof create>;
  let dashboard!: ReturnType<typeof create>;
  act(() => {
    standalone = create(<ContactsPage />);
    dashboard = create(<DashboardContacts />);
  });

  expect(standalone.root.findByType('ContactsScreen' as never).props.standalone).toBe(true);
  expect(dashboard.root.findByType('ContactsScreen' as never).props.standalone).toBeUndefined();

  act(() => {
    standalone.unmount();
    dashboard.unmount();
  });
});
