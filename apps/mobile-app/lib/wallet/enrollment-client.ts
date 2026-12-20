import { parsePublicWallet } from '@hashpass/wallet/manifest';
import type { WalletEnrollment } from '@hashpass/wallet';
import { apiClient } from '../api-client';
import { STEP_UP_HEADER } from '../step-up-session';
import type { PublicWalletBalanceSource, WalletEnrollmentClient } from './enrollment.types';

function enrollment(value: unknown): WalletEnrollment {
  const row = value as WalletEnrollment;
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!row?.scope || typeof row.scope.ownerId !== 'string' || !uuid.test(row.scope.ownerId) ||
      typeof row.scope.walletId !== 'string' || !uuid.test(row.scope.walletId) ||
      !['development', 'production'].includes(row.scope.environment) ||
      !['enrolled', 'provisioning', 'registered'].includes(row.state) || typeof row.setupEnabled !== 'boolean' ||
      (row.state !== 'enrolled' && (!row.operationId || !uuid.test(row.operationId) || !['testnet', 'mainnet'].includes(row.network ?? '')))) {
    throw new Error('wallet_metadata_unavailable');
  }
  return { ...row, wallet: row.state === 'registered' ? parsePublicWallet(row.wallet) : null };
}

function publicBalanceSource(value: unknown): PublicWalletBalanceSource {
  const row = value as Partial<PublicWalletBalanceSource> | null;
  if (!row || (row.state !== 'enrolled' && row.state !== 'provisioning' && row.state !== 'registered') ||
      (row.network != null && !['testnet', 'mainnet'].includes(row.network)) ||
      (row.state === 'registered' && !row.wallet) ||
      (row.state !== 'registered' && row.wallet !== null)) {
    throw new Error('wallet_metadata_unavailable');
  }
  const wallet = row.state === 'registered' ? parsePublicWallet(row.wallet) : null;
  if (wallet && row.network !== wallet.network) throw new Error('wallet_metadata_unavailable');
  return { state: row.state, network: row.network ?? null, wallet };
}

const failure = (status?: number) => new Error(
  status === 409 ? 'wallet_setup_conflict' : status === 403 ? 'wallet_step_up_required' : 'wallet_metadata_unavailable');

/**
 * `stepUpProof` supplies the short-lived `wallet:sign` proof for mutations. The protected
 * `load()` method is used after the PIN gate; the dashboard's balance view uses a separate
 * public-only projection that returns no wallet ID, owner ID, operation ID, or setup controls.
 */
export const createWalletEnrollmentClient = (stepUpProof: () => string | null = () => null): WalletEnrollmentClient => ({
  async load() {
    const result = await apiClient.get('/wallet/enrollment', { skipEventSegment: true, retries: 0 });
    if (!result.success) {
      // The server distinguishes "no wallet record for this account" from a real outage.
      if (result.status === 409 && (result.data as { error?: string } | undefined)?.error === 'wallet_not_enrolled') {
        throw new Error('wallet_not_enrolled');
      }
      throw new Error('wallet_metadata_unavailable');
    }
    return enrollment(result.data);
  },
  async loadPublicBalanceSource() {
    const result = await apiClient.get('/wallet/enrollment', {
      skipEventSegment: true,
      retries: 0,
      params: { view: 'balance' },
    });
    if (!result.success) {
      if (result.status === 409 && (result.data as { error?: string } | undefined)?.error === 'wallet_not_enrolled') {
        throw new Error('wallet_not_enrolled');
      }
      throw new Error('wallet_metadata_unavailable');
    }
    return publicBalanceSource(result.data);
  },
  async reserve(walletId, operationId) {
    const proof = stepUpProof();
    const result = await apiClient.post('/wallet/enrollment', { action: 'reserve', walletId, operationId },
      { skipEventSegment: true, retries: 0, ...(proof ? { headers: { [STEP_UP_HEADER]: proof } } : {}) });
    if (!result.success) throw failure(result.status);
    return enrollment(result.data);
  },
  async register(walletId, operationId, wallet) {
    const proof = stepUpProof();
    const result = await apiClient.post('/wallet/enrollment', { action: 'register', walletId, operationId, wallet: parsePublicWallet(wallet) },
      { skipEventSegment: true, retries: 0, ...(proof ? { headers: { [STEP_UP_HEADER]: proof } } : {}) });
    if (!result.success) throw failure(result.status);
    return enrollment(result.data);
  },
});

export const walletEnrollmentClient: WalletEnrollmentClient = createWalletEnrollmentClient();
