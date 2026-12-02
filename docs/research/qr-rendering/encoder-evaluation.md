# 编码器选型

R2-B 继续以 **qrcode 1.5.4** 作为唯一正式编码器。原因是现有工具和 Lab 共用同次编码的 `reservedBit`，原始文本和导出验证已覆盖，数字、字母和字节的分段在混排样本上还能降低 Version。细粒度分类由自有矩阵层定义。需要保留针对锁定适配器的掩码契约测试，升级时必须重跑。uqr 有更轻的浏览器入口，可作为审计对照。

| 项目 | qrcode 1.5.4 | uqr 0.1.3 |
| --- | --- | --- |
| 依赖、许可、入口 | MIT，浏览器映射 `lib/browser.js`，现有 NOTICE 和类型。NPM 该版本发布于 2024-08-05。 | MIT，ESM/CJS、无运行时依赖，LICENSE 包含 Project Nayuki 和 Anthony Fu。GitHub v0.1.3 发布于 2026-04-03。 |
| 文本及二进制 | 自动优化混合 Numeric/Alphanumeric/Byte 段。二进制可传 `[{mode:"byte",data:Uint8Array}]`。 | 数字串、整串 QR 字母数字或整串 UTF-8 字节三种选择。二进制 API 传数字数组。UTF-8 走 `encodeURI`，孤立代理项会抛错。 |
| ECC 及 Version | L/M/Q/H，自动选版或显式 Version 1–40。工作区额外做输入长度、有效 Unicode 和容量错误映射。 | L/M/Q/H，min/max Version 1–40。固定等级需关闭 boost，`border:0` 才返回裸矩阵。 |
| Mask | 可自动也可指定 0–7，返回实际 `maskPattern`。 | 可自动（-1）也可指定 0–7，返回实际 Mask。 |
| 功能模块 | `modules.data/reservedBit` 为两个紧凑的 row-major 数组，掩码是锁定版本的内部表示。 | `data/types` 是二维数组。公开枚举中 Position 混含 Finder 与 Separator，Function 混含 Format、Version 及固定暗模块。 |
| 单独浏览器入口 | 33,065 B，gzip 10,136 B。 | 14,240 B，gzip 4,398 B。 |

版本记录用于交代维护状态。这两条时间和本次对照不构成未来维护保证。项目源码、许可证及版本元数据见 [node-qrcode](https://github.com/soldair/node-qrcode)、[NPM qrcode 1.5.4](https://www.npmjs.com/package/qrcode/v/1.5.4)、[uqr v0.1.3](https://github.com/unjs/uqr/releases/tag/v0.1.3) 与 [Nayuki 算法说明](https://www.nayuki.io/page/qr-code-generator-library)。

## 当前基线的最小对照

从仓库根执行 `node docs/research/qr-rendering/probe-encoders.mjs "<留白 QR 路径>"`。探针从两个已安装的锁定依赖加载编码器，通过 TypeScript 内存编译原型实际分类函数，无需写回参考项目。Node 24.22.1，Vite 8.3.3 / es2022 / minify，使用各包浏览器入口导出纯矩阵调用，不含 UI 或 jsQR。体积是该最小入口的对照值。

- 全部 Version 1–40 固定 M、Mask 2、载荷 `A1`，位矩阵逐格一致。两套底层功能区域分别与独立的坐标分类全量一致。原型细分类的差异为每版 45 格 Separator 归入 `position-other`，每版固定暗模块归入 `format`。Alignment 中心标记覆盖 40 个版本，未发现差异。另在 Version 1/7/20/40 用 jsQR 读回 21/45/97/177 格的标准图，文本和字节均匹配。
- 四种 ECC 各用纯数字、字母数字、带 Unicode/Emoji/组合字符/CRLF/首尾空白的文本、混合数字 URL 进行自动编码，共 32 次实际解码均匹配。每种编码器重复生成结果稳定。同一混排 URL 的 qrcode/uqr Version 在 L/M/Q/H 依次为 4/6、5/7、6/9、8/10。部分自动 Mask 不同。
- 小写 ASCII 字节在 Version 40 的 L/M/Q/H 最大值分别为 2,953/2,331/1,663/1,273 字节。两套编码器在每个边界均生成 Version 40，再加一字节均拒绝。边界探针直接使用编码器，因此未受 Tool4Furry 编辑框 2,000 UTF-16 单元限制。
- 包含 0、127、128、254 和 255 的二进制样本逐一验证 Mask 0–7，两套矩阵均相同，jsQR 返回原始字节。任意字节和非法 UTF-8 数据不据此扩大产品输入类型。本轮对照接受不同合法 Mask、分段或 Version 产生的正常矩阵差异。

标准结构见 [DENSO QR Version 与容量](https://www.qrcode.com/en/about/version.html) 与 [GS1 2D in Retail](https://ref.gs1.org/guidelines/2d-in-retail/)。坐标和优先级详见 [現行 QR 矩陣及渲染](../../creative-qr.md#matrix-and-rendering)。
