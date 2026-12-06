import type { AdapterInfo, DeviceCapabilities } from './protocol';

export async function getAdapter() {
  return await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }) ?? undefined;
}

export function adapterInfo(
  info: GPUAdapterInfo, features: GPUSupportedFeatures, limits: GPUSupportedLimits,
): AdapterInfo {
  return {
    vendor: info.vendor,
    architecture: info.architecture,
    fallback: info.isFallbackAdapter,
    shaderF16: features.has('shader-f16'),
    maxBufferSize: limits.maxBufferSize,
    maxStorageBufferBindingSize: limits.maxStorageBufferBindingSize,
    maxStorageBuffersPerShaderStage: limits.maxStorageBuffersPerShaderStage,
    maxComputeWorkgroupStorageSize: limits.maxComputeWorkgroupStorageSize,
  };
}

export async function detectRemovalDevice(): Promise<DeviceCapabilities> {
  const adapter = await getAdapter().catch(() => undefined);
  const deviceMemoryGiB = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return {
    wasm: typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function',
    adapter: adapter && adapterInfo(adapter.info, adapter.features, adapter.limits),
    deviceMemoryGiB,
    // The browser supplies a coarse device class, not currently free memory.
    detailedMemoryWarning: deviceMemoryGiB !== undefined && deviceMemoryGiB <= 4,
  };
}
