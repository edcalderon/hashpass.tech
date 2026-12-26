import type { QrLoginChallenge } from '@hashpass-tech/sdk/auth-qr';
import type { InferenceClientContext } from '../types';

export interface StoredFlow {
  challenge: QrLoginChallenge;
  codeVerifier: string;
  binding: string;
  clientContext: InferenceClientContext;
}
