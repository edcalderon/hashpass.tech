const mockIdentity = jest.fn();
const mockFrom = jest.fn();
const mockMaybeSingle = jest.fn();
const mockParse = jest.fn();
const mockFetch = jest.fn();
const owner = '00000000-0000-4000-8000-000000000001';
const wallet = {
  network: 'testnet',
  ethereum: { path: "m/44'/60'/0'/0/0", address: 'public-eth-address' },
  bitcoin: { path: "m/84'/1'/0'/0/0", address: 'public-btc-address' },
  solana: { path: "m/44'/501'/0'/0'", address: 'public-sol-address' },
};

jest.mock('../../lib/server/resolve-notification-identity', () => ({
  resolveNotificationIdentity: (...args: unknown[]) => mockIdentity(...args),
  isResolveIdentityError: (value: unknown) => Boolean(value && typeof value === 'object' && 'status' in value),
}));
jest.mock('../../lib/supabase-server', () => ({
  getSupabaseServerForRequest: () => ({ from: (...args: unknown[]) => mockFrom(...args) }),
}));
jest.mock('@hashpass/wallet/manifest', () => ({ parsePublicWallet: (...args: unknown[]) => mockParse(...args) }));

import { GET } from '../../app/api/wallet/balance+api';

const request = () => new Request('https://api.hashpass.tech/api/wallet/balance', { headers: { Authorization: 'Bearer test' } });
const response = (body: unknown, ok = true) => ({ ok, json: async () => body, text: async () => JSON.stringify(body) });
const completeBalanceResponse = () => {
  mockFetch.mockImplementation(async (input: RequestInfo | URL) => {
    const url = new URL(String(input));
    if (url.hostname === 'ethereum-sepolia-rpc.publicnode.com') return response({ result: '0xde0b6b3a7640000' });
    if (url.hostname === 'blockstream.info' && url.pathname.startsWith('/testnet/api')) return response({
      chain_stats: { funded_txo_sum: 250_000_000, spent_txo_sum: 50_000_000 },
      mempool_stats: { funded_txo_sum: 10_000_000, spent_txo_sum: 0 },
    });
    return response({ result: { value: 2_000_000_000 } });
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  mockIdentity.mockResolvedValue({ registryUserId: owner });
  mockParse.mockReturnValue(wallet);
  const query: any = {
    select: jest.fn(() => query),
    eq: jest.fn(() => query),
    maybeSingle: (...args: unknown[]) => mockMaybeSingle(...args),
  };
  mockFrom.mockReturnValue(query);
  mockMaybeSingle.mockResolvedValue({ data: {
    state: 'registered', network: 'testnet', ethereum_address: wallet.ethereum.address,
    bitcoin_address: wallet.bitcoin.address, solana_address: wallet.solana.address,
  }, error: null });
  global.fetch = mockFetch as typeof fetch;
});

afterEach(() => { jest.restoreAllMocks(); });

it('requires a resolved owner and a registered wallet before reaching public providers', async () => {
  mockIdentity.mockResolvedValueOnce({ error: 'unauthorized', status: 401 });
  expect((await GET(request())).status).toBe(401);
  mockIdentity.mockResolvedValueOnce({ registryUserId: null });
  expect((await GET(request())).status).toBe(403);
  mockMaybeSingle.mockResolvedValueOnce({ data: null, error: null });
  expect((await GET(request())).status).toBe(409);
  mockMaybeSingle.mockResolvedValueOnce({ data: { state: 'enrolled', network: 'testnet' }, error: null });
  expect((await GET(request())).status).toBe(409);
  expect(mockFetch).not.toHaveBeenCalled();
});

it('fails closed when storage, network metadata, or public wallet validation is unavailable', async () => {
  mockMaybeSingle.mockResolvedValueOnce({ data: null, error: { message: 'offline' } });
  expect((await GET(request())).status).toBe(503);
  mockMaybeSingle.mockResolvedValueOnce({ data: { state: 'registered', network: 'unknown' }, error: null });
  expect((await GET(request())).status).toBe(409);
  mockParse.mockImplementationOnce(() => { throw new Error('invalid public manifest'); });
  expect((await GET(request())).status).toBe(503);
  expect(mockFetch).not.toHaveBeenCalled();
});

it('reads Ethereum, Bitcoin and Solana through testnet providers and returns no-store totals', async () => {
  completeBalanceResponse();
  const result = await GET(request());
  expect(result.status).toBe(200);
  expect(result.headers.get('Cache-Control')).toContain('no-store');
  const body = await result.json();
  expect(body.network).toBe('testnet');
  expect(body.balances).toEqual({ ethereum: 1, bitcoin: 2.1, solana: 2 });
  expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('ethereum-sepolia-rpc.publicnode.com'), expect.objectContaining({ method: 'POST' }));
  expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/address/public-btc-address'), expect.any(Object));
  expect(mockFetch).toHaveBeenCalledWith('https://api.devnet.solana.com', expect.objectContaining({ method: 'POST' }));
});

it('falls back across Ethereum providers and reports unavailable chains without exposing provider payloads', async () => {
  mockFetch.mockImplementation(async (input: RequestInfo | URL) => {
    const url = new URL(String(input));
    if (url.hostname === 'ethereum-sepolia-rpc.publicnode.com') return response({}, false);
    if (url.hostname === 'rpc.sepolia.dev') return response({ result: '0x0' });
    return response({}, false);
  });
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  const result = await GET(request());
  expect(result.status).toBe(503);
  expect(await result.json()).toEqual({ error: 'wallet_balance_unavailable', unavailableAssets: ['bitcoin', 'solana'] });
  expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('rpc.sepolia.dev'), expect.objectContaining({ method: 'POST' }));
  expect(warn).toHaveBeenCalledWith('[wallet/balance] balance providers unavailable for:', 'bitcoin, solana');
});
