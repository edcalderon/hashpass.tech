import type { BifrostAdminSnapshot } from './types/BifrostAdmin.types';

export function isBifrostModelAvailable(snapshot: BifrostAdminSnapshot, providerCode: string, providerModelId: string): boolean {
  const provider = providerCode.toLowerCase();
  const providerPrefix = `${provider}/`;
  const qualifiedModelId = providerModelId.toLowerCase().startsWith(providerPrefix)
    ? `${providerPrefix}${providerModelId.slice(providerPrefix.length)}`
    : `${providerPrefix}${providerModelId}`;
  return snapshot.status.status === 'available'
    && snapshot.status.data?.healthy === true
    && snapshot.providers.status === 'available'
    && snapshot.models.status === 'available'
    && Boolean(snapshot.providers.data?.some((item) => item.id.toLowerCase() === provider && item.enabled !== false))
    && Boolean(snapshot.models.data?.some((model) => {
      const providerMatches = !model.provider || model.provider.toLowerCase() === provider;
      return providerMatches && (model.id === providerModelId || model.id === qualifiedModelId);
    }));
}
