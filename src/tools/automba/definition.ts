import type { ToolDefinition } from '../types';

export const definition = {
  id: 'automba',
  slug: 'automba',
  category: 'development',
  group: 'developer-utilities',
  roles: ['developer'],
  mode: 'form',
  status: 'draft',
  regions: ['cn', 'global'],
  copy: {
    zh: {
      title: 'AutoMBA',
      summary: '在浏览器本地运行 AutoMBA 引擎（WebAssembly），化简反编译 C 中的 MBA 混淆。',
      description: '在本地 WebAssembly 中运行 AutoMBA 引擎，化简混合布尔算术（MBA）混淆的反编译 C 片段，支持根变量合并、深度传播与抽样等价校验。',
    },
    en: {
      title: 'AutoMBA',
      summary: 'Simplify MBA obfuscation in decompiled C locally with the AutoMBA engine compiled to WebAssembly.',
      description: 'Run the AutoMBA engine in local WebAssembly to simplify mixed boolean-arithmetic obfuscation in decompiled C fragments, with root-variable merge, deep propagation and a sampled equivalence check.',
    },
  },
} satisfies ToolDefinition;
