import type { ToolDefinition } from '../types';

export const definition = {
  id: 'auto-wasm',
  slug: 'auto-wasm',
  category: 'development',
  group: 'developer-utilities',
  roles: ['developer'],
  mode: 'form',
  status: 'draft',
  regions: ['cn', 'global'],
  copy: {
    zh: {
      title: 'AutoWASM',
      summary: '在浏览器本地化简反编译代码中的 MBA 混淆，结果由编译为 WebAssembly 的 Go 引擎计算。',
      description: '在本地 WebAssembly 中化简混合布尔算术（MBA）混淆的反编译 C 片段，支持根变量合并、深度传播与抽样等价校验。',
    },
    en: {
      title: 'AutoWASM',
      summary: 'Simplify MBA obfuscation in decompiled C locally, using a Go engine compiled to WebAssembly.',
      description: 'Simplify mixed boolean-arithmetic obfuscation in decompiled C fragments with root-variable merge, deep propagation and a sampled equivalence check, all in local WebAssembly.',
    },
  },
} satisfies ToolDefinition;
