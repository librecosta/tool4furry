import { backgroundRemoverDefinition } from '../tools/background-remover/definition';
import type { ToolPageContent } from './tool-content';

const copy = backgroundRemoverDefinition.copy;

export const backgroundRemoverContent = {
  "en": {
    title: "Free AI Background Remover – Remove Image Backgrounds | Tool4Furry",
    h1: copy["en"].title,
    description: "Remove image backgrounds for free with local AI. Refine edges, replace backgrounds, crop and export PNG, WebP or JPEG without uploading your images.",
    intro: "Remove backgrounds, refine cutouts, replace backgrounds and export your images. Ideal for photos, furry artwork, avatars and stickers, with all processing performed locally in your browser.",
    features: [
      "**Local AI.** Choose Quick or Detailed Removal.",
      "**Edge cleanup.** Erase or restore with a brush and adjust the mask.",
      "**Magic editing.** Erase or restore similar colors in a connected area or across the image.",
      "**Before and after.** Drag the divider to compare the original and result.",
      "**Backgrounds.** Keep transparency, use a solid color, blur the original, or choose a local image or a featured asset.",
      "**Flexible export.** Crop, rotate, flip or scale proportionally, then save as PNG, WebP or JPEG.",
    ],
    steps: [
      "**Import an image.** Choose a file, drop it into the workspace or paste it from the clipboard.",
      "**Remove the background.** Select Quick or Detailed Removal and run it.",
      "**Refine the cutout.** Use brushes, magic tools or mask adjustments, and compare with the original.",
      "**Finish and export.** Set the background or crop, then choose the format, quality where available and scale.",
    ],
    limitations: [
      "Accepts static images your browser can decode.",
      "The first automatic removal loads the model and inference runtime.",
      "WebGPU and CPU-based WASM are available depending on the browser and device.",
      "Detailed Removal takes more memory and processing power.",
      "Automatic separation may need manual cleanup.",
      "PNG and WebP can preserve transparency. JPEG requires a fully opaque result.",
      "Processes one image at a time. Batch processing and animated background removal are unavailable.",
    ],
    faq: [
      {
        question: "Will my images be uploaded?",
        answer: "No. The browser opens, processes, edits and exports your images locally. Automatic removal loads model and runtime files without uploading your images.",
      },
      {
        question: "What is the difference between Quick and Detailed Removal?",
        answer: "Quick Removal uses a smaller model. Detailed Removal uses a larger model that is generally better suited to complex subjects, fur and detailed illustrations, and requires more memory and processing power.",
      },
      {
        question: "Why does the first removal take longer?",
        answer: "The browser first prepares model and runtime files. An initialized session can be reused with the same model and execution backend while it stays active.",
      },
      {
        question: "Can I use it without WebGPU?",
        answer: "Try WASM to run removal on the CPU. What it can handle depends on the browser, device performance and memory.",
      },
      {
        question: "Does it work on furry artwork and fursuit photos?",
        answer: "Yes. You can use it for character art, fursuit photos, avatars and stickers. Use Restore or the magic tools to recover fine outlines, fur and ornaments that were removed.",
      },
      {
        question: "How is Magic Erase different from Erase?",
        answer: "Erase changes the mask where you brush. Magic Erase uses the original colors to find similar pixels in a connected area or across the image. Magic Restore does the reverse. Both magic edits can be undone.",
      },
      {
        question: "How do I save an image with a transparent background?",
        answer: "Choose a transparent output background and export PNG or WebP with transparency. You can also trim transparent edges.",
      },
      {
        question: "Will removal reduce my image resolution?",
        answer: "The original pixel dimensions are kept by default unless you crop or scale the export. Mask precision, edge treatment and lossy encoding can still affect image quality.",
      },
    ],
  },
  "zh": {
    title: "免费在线图片背景移除 - AI 抠图与透明背景 | Tool4Furry",
    h1: copy["zh"].title,
    description: "免费在线 AI 抠图，在浏览器本地移除图片背景，无需上传。支持快速与精细抠图、手动修边、背景替换、裁剪及 PNG、WebP、JPEG 导出。",
    intro: "一键移除图片背景，自由修整遮罩、替换背景并导出图片。适用于照片、兽设插画、头像与贴纸，所有处理均在浏览器本地完成。",
    features: [
      "**本地 AI 抠图。** 可选快速抠图或精细抠图。",
      "**手动修边。** 用笔刷擦除或恢复细节，也可调整遮罩。",
      "**魔法编辑。** 按相连区域或全图颜色匹配，擦除或恢复相似颜色。",
      "**前后对比。** 拖动分割线比对原图和结果。",
      "**背景替换。** 可保留透明背景、使用纯色、模糊原图，或选择本地图片和精选素材。",
      "**灵活导出。** 支持裁剪、旋转、翻转、等比缩放，导出 PNG、WebP 或 JPEG。",
    ],
    steps: [
      "**导入图片。** 选择文件、拖入图片，或从剪贴板粘贴。",
      "**移除背景。** 选择快速抠图或精细抠图，然后开始处理。",
      "**修整结果。** 使用笔刷、魔法工具或遮罩调整，并与原图对比。",
      "**调整并导出。** 设置背景和裁剪范围，再选择格式、适用的质量选项及缩放比例。",
    ],
    limitations: [
      "支持浏览器能够解码的静态图片。",
      "首次自动抠图需要加载模型及推理运行时。",
      "可使用 WebGPU 或由 CPU 执行的 WASM，实际可用性取决于浏览器和设备。",
      "精细抠图需要更多内存和计算资源。",
      "自动分割结果可能需要手动修边。",
      "PNG 和 WebP 可以保留透明通道。JPEG 要求结果完全不透明。",
      "每次处理一张图片，暂不支持批量或动画背景移除。",
    ],
    faq: [
      {
        question: "图片会上传到服务器吗？",
        answer: "不会。图片读取、AI 抠图、编辑和导出都在当前浏览器中完成。自动抠图会加载模型及推理资源，用户图片始终留在本地。",
      },
      {
        question: "快速抠图和精细抠图有什么区别？",
        answer: "快速抠图的模型较轻量。精细抠图使用更大的模型，通常更适合复杂主体、毛发和细节丰富的插画，同时需要更多内存和计算资源。",
      },
      {
        question: "为什么第一次抠图等待较久？",
        answer: "首次使用需要准备模型和推理运行时。只要会话仍然有效，同一模型和执行后端就能复用已初始化的会话。",
      },
      {
        question: "不支持 WebGPU 还能使用吗？",
        answer: "可以尝试用 WASM 在 CPU 上执行抠图。实际处理能力取决于浏览器、设备性能和内存。",
      },
      {
        question: "可以用于兽设插画和兽装照片吗？",
        answer: "可以。适用于角色插画、兽装照片、头像和贴纸。毛发、描边、细线条和误删的装饰可以用恢复笔刷或魔法工具修整。",
      },
      {
        question: "魔法擦除与普通擦除有什么区别？",
        answer: "普通擦除按笔刷轨迹修改遮罩。魔法擦除根据原图颜色查找相连区域或全图中的相似颜色。魔法恢复的作用相反，两种魔法操作都可以撤销。",
      },
      {
        question: "如何保存透明背景的图片？",
        answer: "把输出背景设为透明，导出 PNG 或保留透明通道的 WebP。也可以选择去除透明留白。",
      },
      {
        question: "抠图后会降低图片分辨率吗？",
        answer: "默认保留原图像素尺寸。主动裁剪或缩放会改变输出尺寸，遮罩精度、边缘处理和有损编码也可能影响画质。",
      },
    ],
  },
} satisfies Record<'en' | 'zh', ToolPageContent>;
export const backgroundRemoverNoticesLabel = {
  en: 'Model sources and licenses',
  zh: '模型来源与许可',
  'zh-Hant': '模型來源與授權',
  ja: 'モデルの出典とライセンス',
  ko: '모델 출처 및 라이선스',
  es: 'Fuentes y licencias de los modelos',
  'pt-BR': 'Fontes e licenças dos modelos',
  de: 'Modellquellen und Lizenzen',
  fr: 'Sources et licences des modèles',
  ru: 'Источники и лицензии моделей',
  it: 'Fonti e licenze dei modelli',
  nl: 'Modelbronnen en licenties',
  pl: 'Źródła i licencje modeli',
  tr: 'Model kaynakları ve lisansları',
  id: 'Sumber dan lisensi model',
} as const;
