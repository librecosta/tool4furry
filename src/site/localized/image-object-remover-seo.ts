import { objectRemoverDefinition } from '../../tools/image-object-remover/definition';
import type { ToolPageContent } from '../tool-content';

const { copy } = objectRemoverDefinition;

export const imageObjectRemoverContent = {
  en: {
    title: 'AI Object Remover - Remove Unwanted Objects Online | Tool4Furry',
    h1: copy.en.title,
    description: 'Remove unwanted objects, people, text and watermarks from photos for free. Brush over an area and let AI repair it in your browser. No image uploads required.',
    intro: 'Remove people and power lines from travel photos, clean up text on screenshots, or fix small imperfections in illustrations and transparent stickers. Brush over an area and AI will use the surrounding colors, textures and shapes to fill it in. For small marks and scratches on smooth backgrounds, Local Repair works without downloading an AI model.',
    headings: {
      steps: 'How to remove objects from an image',
      limitations: 'Tips and limitations',
      faq: 'Frequently asked questions',
    },
    steps: [
      '**Choose an image.** Drop a still PNG, JPEG, WebP or AVIF image into the editor, or open one from your device. Your browser must be able to decode the image.',
      '**Brush over the object.** Cover the object along with any shadows or reflections. Drag with the left mouse button to select and the right mouse button to erase part of the selection.',
      '**Repair the image.** Choose AI Erase or Local Repair. Hold the compare button to see the original, or undo the edit and adjust your selection.',
      '**Download the result.** Save as PNG by default, or switch to Advanced mode to adjust the surrounding area for AI Erase, output format and image quality.',
    ],
    limitations: [
      'AI Erase estimates what belongs in the selected area. Large selections, facial features and detailed line art can produce unexpected results. Try working in smaller sections.',
      'AI Erase downloads a model and runtime files on first use. Local Repair works without an AI model.',
      'Transparent images retain their original transparency during repair. Colors and outlines near transparent edges may change.',
    ],
    faq: [
      {
        question: 'What’s the difference between AI Erase and Local Repair?',
        answer: 'AI Erase uses the surrounding image to fill in the selected area. It works well for objects, people and clutter against detailed backgrounds. Local Repair uses nearby pixels and is usually faster for small marks, scratches and smooth backgrounds.',
      },
      {
        question: 'How do I remove people or unwanted objects from a photo?',
        answer: 'Brush over the entire object, including its shadow, and run AI Erase. If part of the object remains, use a smaller brush for another pass or undo the edit and refine your selection.',
      },
      {
        question: 'Can I remove text and watermarks from an image?',
        answer: 'Yes. You can remove text, timestamps, temporary labels and watermarks from images you own or have permission to edit. Try Local Repair on simple backgrounds and AI Erase on more detailed ones.',
      },
      {
        question: 'How can I get a more natural result?',
        answer: 'Extend your selection slightly beyond the object while leaving enough surrounding detail for reference. For repeating textures or straight lines, try adjusting the surrounding area for AI Erase in Advanced mode.',
      },
      {
        question: 'Can I edit transparent PNGs and illustrations?',
        answer: 'Yes. The tool preserves the image’s original transparency, so you can clean up character artwork, stickers and illustrations. Use a smaller brush around fine outlines, fur and facial features.',
      },
      {
        question: 'Will the exported image keep its original resolution?',
        answer: 'Yes. The exported image retains its original pixel dimensions. PNG works well for transparency and sharp lines. JPEG and WebP offer adjustable quality for smaller files. WebP is available when your browser can encode it. JPEG fills transparent areas with the background color you choose.',
      },
      {
        question: 'Are my images uploaded to a server?',
        answer: 'No. Image processing, selection editing, AI inference and export all take place in your browser.',
      },
    ],
  },
  zh: {
    title: '图片物体消除 - 在线 AI 消除笔，去除路人、文字和杂物 | Tool4Furry',
    h1: copy.zh.title,
    description: '免费在线 AI 图片物体消除工具，涂抹即可去除照片中的路人、杂物、文字和水印，支持局部修复、原图对比及原始分辨率导出。图片在浏览器本地处理，无需上传。',
    intro: '清除风景照片中的路人和电线，移除截图上的文字，或修整插画和透明贴纸中的局部瑕疵。使用画笔选中需要处理的区域，AI 会根据周围的颜色、纹理和结构补全画面。对于纯色背景上的污点和细小划痕，也可以直接使用无需下载模型的局部修复。',
    headings: {
      steps: '如何消除图片中的物体？',
      limitations: '使用提示',
      faq: '常见问题',
    },
    steps: [
      '**选择图片。** 拖入或打开一张浏览器可解码的 PNG、JPEG、WebP 或 AVIF 静态图片。',
      '**涂抹选区。** 使用画笔覆盖需要消除的物体，尽量包含相关的阴影和反光。鼠标左键绘制，右键擦除多余选区。',
      '**执行修复。** 选择 AI 消除或局部修复。按住对比按钮查看原图，不满意时可以撤销并重新调整选区。',
      '**下载图片。** 默认导出 PNG，高级模式支持调整 AI 消除的参考范围、输出格式和图片质量。',
    ],
    limitations: [
      'AI 消除根据周围图像推测缺失内容。较大的选区、复杂五官和精细线稿可能产生不自然的细节，尝试分多次修复通常更容易控制结果。',
      '首次使用 AI 消除需要下载模型及运行资源。局部修复无需下载 AI 模型。',
      '修复时会保留图片的原始透明度。修复靠近透明轮廓的区域时，颜色和描边可能发生变化。',
    ],
    faq: [
      {
        question: 'AI 消除和局部修复有什么区别？',
        answer: 'AI 消除会根据周围的图像内容补全选区，适合移除物体、路人和复杂背景上的杂物。局部修复通过邻近像素填补选区，适合纯色背景、污点和细小划痕，处理速度通常更快。',
      },
      {
        question: '如何去除照片中的路人或杂物？',
        answer: '使用画笔完整覆盖目标及其阴影，再执行 AI 消除。如果结果中仍有残留，可以缩小笔刷继续修复，或撤销后重新调整选区。',
      },
      {
        question: '可以去除图片中的文字和水印吗？',
        answer: '可以处理自己拥有或获得编辑授权的图片中的文字、日期、一时添加的标记和水印。简单背景可以先尝试局部修复，复杂背景建议使用 AI 消除。',
      },
      {
        question: '如何获得更自然的修复效果？',
        answer: '让选区略微覆盖目标边缘，同时保留足够的周围画面作为参考。遇到复杂纹理或规则线条时，可以在高级模式中调整 AI 消除的参考范围，比较不同设置下的结果。',
      },
      {
        question: '支持透明 PNG 和插画吗？',
        answer: '支持。工具会保留图片原有的透明度，适合清理角色立绘、透明贴纸和插画中的局部瑕疵。涉及精细描边、毛发和五官时，建议使用较小的笔刷分次处理。',
      },
      {
        question: '导出图片会降低分辨率吗？',
        answer: '工具保留原始图片尺寸。PNG 适合需要透明背景或清晰线条的图片，JPEG 和 WebP 可以通过调整质量减小文件体积。浏览器支持 WebP 编码时才提供该格式。导出 JPEG 时，透明区域会填充所选的背景色。',
      },
      {
        question: '我的图片会上传到服务器吗？',
        answer: '不会。图片读取、选区编辑、AI 推理和图片导出均在你的浏览器中完成。',
      },
    ],
  },
} satisfies Record<keyof typeof copy, ToolPageContent>;
