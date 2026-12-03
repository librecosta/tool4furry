export const models = {
  u2netp: { size: 320, input: 'input.1', output: '1959' },
  birefnet: { size: 512, input: 'input_image', output: 'output_image' },
} as const;

export type Model = keyof typeof models;
export type Backend = 'wasm' | 'webgpu';
export type Selection = { model: Model; backend: Backend };
export const defaultSelection: Selection = { model: 'u2netp', backend: 'wasm' };
export const preferredBackend = (model: Model): Backend => model === 'birefnet' ? 'webgpu' : 'wasm';

export type Dimensions = { width: number; height: number };
export type Probability = Dimensions & { values: Float32Array<ArrayBuffer> };
export type AdapterInfo = {
  vendor: string;
  architecture: string;
  fallback: boolean;
  shaderF16: boolean;
  maxBufferSize: number;
  maxStorageBufferBindingSize: number;
  maxStorageBuffersPerShaderStage: number;
  maxComputeWorkgroupStorageSize: number;
};
export type DeviceCapabilities = {
  wasm: boolean;
  adapter?: AdapterInfo;
  deviceMemoryGiB?: number;
  detailedMemoryWarning: boolean;
};

export type WorkPhase = 'preparing-resources' | 'initializing-model' | 'removing-background' | 'preparing-result';
export type Phase = 'idle' | WorkPhase | 'completed' | 'cancelled' | 'failed';
export type ResourceProgress = {
  current: 'model' | 'webgpu-wasm';
  resourceBytesRead: number;
  resourceBytesTotal: number;
  totalBytesRead: number;
  totalBytes: number;
};
export type Runtime = {
  status: 'ready';
  backend: Backend;
  cpuFallbackAllowed: boolean;
  adapter?: AdapterInfo;
};
export type Failure = {
  code: 'unsupported' | 'image' | 'resource' | 'initialization' | 'inference' | 'result'
    | 'device-lost' | 'memory' | 'worker';
  message: string;
  phase?: WorkPhase;
};
export type RemovalResult = {
  source: Dimensions;
  probability: Probability;
  // One mask byte per original image pixel, before multiplication by source alpha.
  initialMask: Uint8ClampedArray<ArrayBuffer>;
  png: Blob;
  reusedSession: boolean;
  runtime: Runtime;
};

export type RunRequest = Selection & { id: number; image: Blob };
export type WorkerMessage =
  | { id: number; type: 'phase'; phase: WorkPhase }
  | { id: number; type: 'source'; source: Dimensions }
  | { id: number; type: 'progress'; progress: ResourceProgress }
  | { id: number; type: 'runtime'; runtime: Runtime }
  | { id: number; type: 'completed'; result: RemovalResult }
  | { id: number; type: 'failed'; error: Failure }
  | { type: 'device-lost'; message: string };
