export type ProjectPasswordLoginInput = {
  identifier?: unknown;
  username?: unknown;
  password?: unknown;
};

export type ProjectPasswordResetRequestInput = {
  identifier?: unknown;
};

export type ProjectPasswordResetCompleteInput = {
  token?: unknown;
  password?: unknown;
};
