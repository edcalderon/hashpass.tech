import type { BalanceCurrency, WalletBalanceSnapshot } from '../../components/wallet/WalletEnrollmentView.types';
import type { AssetPrice, PublicWallet, QuoteCurrency, WalletBalanceApiResponse } from './balance-client.types';
import { apiClient } from '../api-client';

const REQUEST_TIMEOUT_MS = 8_000;
const BALANCE_API_TIMEOUT_MS = 15_000;
const PRICE_IDS = {
  ethereum: 'ethereum',
  bitcoin: 'bitcoin',
  solana: 'solana',
} as const;

const FIAT_QUOTE_CODES: readonly QuoteCurrency[] = [
  'usd', 'ars', 'brl', 'clp', 'cop', 'cup', 'dop', 'mxn', 'uyu',
];

// $LKS is the regional index reference used by HASHPASS. Its published basket
// is BRL 40%, MXN 30%, COP 15%, CLP 10%, and ARS 5%. We derive the reference
// unit from the same public quote set as the wallet total; no token price is
// invented when one of the basket inputs is missing.
const LKS_BASKET: readonly (readonly [QuoteCurrency, number])[] = [
  ['brl', 0.4],
  ['mxn', 0.3],
  ['cop', 0.15],
  ['clp', 0.1],
  ['ars', 0.05],
];

class BalanceUnavailableError extends Error {
  constructor() {
    super('wallet_balances_unavailable');
    this.name = 'BalanceUnavailableError';
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await globalThis.fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) throw new BalanceUnavailableError();
    return await response.json() as T;
  } catch {
    throw new BalanceUnavailableError();
  } finally {
    clearTimeout(timeout);
  }
}

async function readPrices(): Promise<Record<keyof typeof PRICE_IDS, AssetPrice>> {
  const ids = Object.values(PRICE_IDS).join(',');
  const body = await requestJson<Record<string, AssetPrice>>(
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=${FIAT_QUOTE_CODES.join(',')}`,
    { headers: { Accept: 'application/json' } },
  );
  return {
    ethereum: body[PRICE_IDS.ethereum] ?? {},
    bitcoin: body[PRICE_IDS.bitcoin] ?? {},
    solana: body[PRICE_IDS.solana] ?? {},
  };
}

const finite = (value: unknown): number | null => {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

/**
 * Reads public chain balances and converts them with the current public market
 * quote. No private key or wallet secret is sent; when an indexer or quote
 * source is unavailable the UI receives null rather than a fabricated zero.
 */
export async function fetchWalletBalanceSnapshot(wallet: PublicWallet): Promise<WalletBalanceSnapshot> {
  // RPC reads happen behind the authenticated wallet API because public providers
  // may reject browser origins with CORS while still being reachable server-side.
  const [balanceResponse, prices] = await Promise.all([
    apiClient.get('/wallet/balance', {
      skipEventSegment: true,
      retries: 0,
      timeout: BALANCE_API_TIMEOUT_MS,
    }),
    readPrices(),
  ]);
  if (!balanceResponse.success) throw new BalanceUnavailableError();
  const balanceData = balanceResponse.data as WalletBalanceApiResponse;
  if (balanceData.network !== wallet.network) throw new BalanceUnavailableError();

  const { ethereum, bitcoin, solana } = balanceData.balances;
  if (![ethereum, bitcoin, solana].every((value) => Number.isFinite(value) && value >= 0)) {
    throw new BalanceUnavailableError();
  }

  const quantities = { ethereum, bitcoin, solana };
  const totals = (['USD', 'ARS', 'CLP', 'COP', 'CUP', 'DOP', 'MXN', 'UYU', 'LKS'] as const)
    .reduce<Record<BalanceCurrency, number | null>>((result, currency) => {
    if (currency === 'LKS') return result;
    const key = currency.toLowerCase() as keyof AssetPrice;
    const converted = (Object.keys(quantities) as (keyof typeof quantities)[]).reduce((sum, asset) => {
      const price = finite(prices[asset][key]);
      return price === null ? null : sum === null ? null : sum + quantities[asset] * price;
    }, 0 as number | null);
    result[currency] = converted;
    return result;
  }, { USD: null, ARS: null, CLP: null, COP: null, CUP: null, DOP: null, MXN: null, UYU: null, LKS: null });

  const totalUsd = totals.USD;
  const referencePrice = LKS_BASKET.reduce<number | null>((sum, [currency, weight]) => {
    const usd = finite(prices.ethereum.usd);
    const local = finite(prices.ethereum[currency]);
    if (usd === null || local === null || local <= 0) return null;
    return sum === null ? null : sum + (usd / local) * weight;
  }, 0);
  totals.LKS = totalUsd === null || referencePrice === null || referencePrice <= 0
    ? null
    : totalUsd / referencePrice;

  return { totals, updatedAt: new Date().toISOString() };
}
