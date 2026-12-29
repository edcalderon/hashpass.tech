export type ProjectPasswordResetDelivery =
  | { status: 'sent' }
  | { status: 'missing_email' }
  | { status: 'account_unavailable' }
  | { status: 'email_unavailable' };
