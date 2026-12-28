export type InferenceApiKeyRecord = {
  binding_id: string;
  project_id: string;
  bifrost_virtual_key_id: string;
};

export type InferenceApiModelRecord = {
  public_alias: string;
};

export type InferenceApiResolvedModel = {
  public_alias: string;
  provider_code: string;
  provider_model_id: string;
};

export type ChatCompletionInput = Record<string, unknown> & {
  model?: unknown;
  messages?: unknown;
  stream?: unknown;
};
