import type { ToolPageContent } from '../tool-content';
import { avatarCropperCopy } from './avatar-cropper-copy';

export const avatarCropperContent = {
  en: {
    title: 'Avatar Cropper – Crop & Resize Profile Pictures | Tool4Furry',
    h1: avatarCropperCopy.en.title,
    description: 'Crop square, round or rounded-square profile pictures. Choose common sizes or platform presets, download one image or export a multi-size avatar pack.',
    intro: 'Frame an image once and prepare avatars for different platforms. Crop square, circular or rounded-square images, preview them at different sizes, and download a single image or a multi-size avatar pack.',
    faq: [
      {
        question: 'How do I crop a profile picture online?',
        answer: 'Import an image, then drag, zoom, rotate or flip it to adjust the framing. Choose an avatar shape and output size, then download the result. Advanced mode also offers precise framing, background colors, borders and custom dimensions.',
      },
      {
        question: 'How do I make a circular avatar with a transparent background?',
        answer: 'Choose a circular or rounded-square shape and export as PNG or WebP. Areas outside the selected shape remain transparent. JPEG does not support transparency and requires a solid background.',
      },
      {
        question: 'What is the difference between Cover and Padding?',
        answer: 'Cover keeps the image large enough to fill the avatar frame, making it suitable for ordinary photos. Padding lets you scale down and reposition the image, which is useful for transparent character artwork, logos or avatars with extra background space.',
      },
      {
        question: 'What avatar sizes are supported?',
        answer: 'Quick mode offers common sizes of 64, 128, 256, 512 and 1024 pixels. Advanced mode adds more sizes, custom dimensions and presets for platforms such as Discord, Telegram, Steam, GitHub, X, QQ and WeChat. These presets are practical recommendations, not mandatory platform requirements.',
      },
      {
        question: 'Can I export avatars in multiple sizes at once?',
        answer: 'Yes. Open the avatar pack settings and select the shapes and sizes you need. The tool generates multiple images using the same framing and packages them into a ZIP file. If you select only one shape and one size, the image is downloaded directly.',
      },
      {
        question: 'What image formats are supported?',
        answer: 'Import static PNG, JPEG, WebP or AVIF images and export PNG, WebP or JPEG. Advanced mode provides quality settings for WebP and JPEG.',
      },
      {
        question: 'Are my images uploaded?',
        answer: 'No. Cropping, previews, image encoding and avatar pack generation all take place in your browser. Your original image does not need to be uploaded to a server.',
      },
    ],
  },
  zh: {
    title: '在线头像裁剪 - 圆形、方形与圆角头像 | Tool4Furry',
    h1: avatarCropperCopy.zh.title,
    description: '在线裁剪圆形、方形和圆角头像，支持常用尺寸、社交平台预设、自定义背景和边框。直接下载单张头像，或一次导出多尺寸 ZIP 素材包。',
    intro: '一次调整构图，生成适合不同平台的头像。支持方形、圆形和圆角方形裁剪、实时尺寸预览，以及单张图片和多规格素材包导出。',
    faq: [
      {
        question: '如何在线裁剪头像？',
        answer: '导入一张图片，通过拖动、缩放、旋转或翻转调整构图，选择头像形状和输出尺寸，即可直接下载。高级模式还支持精确构图、背景颜色、边框和自定义尺寸。',
      },
      {
        question: '如何制作透明背景的圆形头像？',
        answer: '选择圆形或圆角方形，并使用 PNG 或 WebP 格式导出，裁剪范围之外的区域将保持透明。JPEG 不支持透明通道，需要使用实色背景填充。',
      },
      {
        question: '填满和留白模式有什么区别？',
        answer: '填满模式让图片始终覆盖头像裁剪区域，适合普通照片。留白模式允许自由缩小和移动图片，适合透明角色插画、Logo 或需要额外背景空间的头像。',
      },
      {
        question: '支持哪些头像尺寸？',
        answer: '快速模式提供 64、128、256、512 和 1024 像素的常用尺寸。高级模式支持更多尺寸、自定义尺寸，以及 QQ、微信、Discord、Telegram、Steam、GitHub、X 等平台预设。这些预设是实用参考尺寸，并非平台强制要求。',
      },
      {
        question: '可以一次导出多个尺寸的头像吗？',
        answer: '可以。打开素材包导出设置，选择需要的形状和尺寸，即可使用同一构图生成多张头像并打包为 ZIP。如果只选择一种形状和一种尺寸，则直接下载图片。',
      },
      {
        question: '支持哪些图片格式？',
        answer: '支持导入静态 PNG、JPEG、WebP 和 AVIF 图片，导出 PNG、WebP 和 JPEG。高级模式可以调整 WebP 和 JPEG 的编码质量。',
      },
      {
        question: '我的图片会被上传吗？',
        answer: '不会。头像裁剪、预览、编码和素材包生成均在浏览器中完成，无需将原始图片上传至服务器。',
      },
    ],
  },
} satisfies Record<keyof typeof avatarCropperCopy, ToolPageContent>;
