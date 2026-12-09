import type { ToolPageContent } from '../tool-content';
import { fursonaColorAdvisorCopy } from './fursona-color-advisor-copy';

export const fursonaColorAdvisorContent = {
  en: {
    title: 'Fursona Color Advisor – Palette Generator | Tool4Furry',
    h1: fursonaColorAdvisorCopy.en.title,
    description: 'Explore fursona colors with 8 character templates, 80 curated palettes and random color generation. Create, customize and share your own color reference card.',
    intro: 'Find colors for your fursona and see how they work together on a character. Explore fur, markings, eye colors and accents in real time, then create a color reference card for art commissions, fursuit projects or your personal collection.',
    features: [
      '**Eight character templates.** Choose from wolf, dragon, jaguar, tiger, snow leopard, hyena, shark and lion, each with its own silhouette, markings and color regions.',
      '**Live six-color editing.** Select a character region and adjust its color using the color picker, HEX input or screen eyedropper.',
      '**80 curated palettes.** Each species has ten distinct palettes: Classic, Glacier, Twilight, Forest, Pastel, Dark, Neon, Crimson, Royal and Tidal.',
      '**Palette exploration.** Generate variations of the current style or use Random mode to explore new hue and lightness combinations.',
      '**Color locking.** Keep the colors you like while adjusting the remaining regions, with undo and redo support.',
      '**Personalized color cards.** Add a character name, multiline description and custom background to a card combining your character artwork and color information.',
      '**Export and sharing.** Download JPG, PNG or WebP images, copy color values or share a link that restores your palette.',
    ],
    steps: [
      '**Choose a character:** Select a species from the eight available templates.',
      '**Explore palettes:** Try different styles or use Random mode to discover new color combinations.',
      '**Adjust colors:** Select a character region or color swatch to edit it. Lock the colors you want to keep while exploring the others.',
      '**Customize your card:** Add a character name and description, then choose a background.',
      '**Download or share:** Download your color reference card, copy the color values or share a link to the editable palette.',
    ],
    limitations: [
      'Each built-in template has six independently editable color slots, with species-specific color roles.',
      'HEX color input is supported. Screen color picking depends on browser support.',
      'Color reference cards are exported at 1600 × 1000 pixels in JPG, PNG or WebP format.',
      'Only built-in character templates are supported. Automatic recoloring of uploaded character artwork is not available.',
      'Color cards are intended as color references rather than complete character reference sheets with multiple views and detailed anatomy.',
    ],
    faq: [
      {
        question: 'What can I do with the Fursona Color Advisor?',
        answer: 'Choose a character template, edit its six color regions and see how the colors look together on the full character. You can then create a color reference card from your finished palette.',
      },
      {
        question: 'Which furry species are available?',
        answer: 'The tool includes eight species: wolf, dragon, jaguar, tiger, snow leopard, hyena, shark and lion. Each has its own character design, markings and color roles, including dragon wings, shark fins and lion manes.',
      },
      {
        question: 'How do I choose colors for my fursona?',
        answer: 'Start with the Classic palette or another style. Choose a primary color, then refine the secondary colors, markings and eyes. Lock the colors you like and generate new combinations for the remaining regions, or enter your own color values.',
      },
      {
        question: 'What is the difference between regenerating a style and using Random mode?',
        answer: 'Within a fixed style, regeneration preserves the primary color and locked colors while creating variations of the selected palette. Random mode explores a wider range of color relationships and lightness combinations, including changes to the primary color when it is unlocked.',
      },
      {
        question: 'How do I keep colors I have already chosen?',
        answer: 'Use the lock button next to a color. Locked colors cannot be changed by manual editing, style changes or random generation until they are unlocked. Selecting a different species loads its Classic palette.',
      },
      {
        question: 'Can I upload and recolor my own fursona artwork?',
        answer: 'Not at the moment. The tool uses built-in, recolorable vector character templates. You can manually enter colors from your existing character design or use the screen eyedropper in supported browsers.',
      },
      {
        question: 'Can I use the color card for art commissions or fursuit projects?',
        answer: 'Yes. The card can serve as a color reference for artists and fursuit makers, with character artwork, color roles and exact HEX values. Character construction details and physical material colors should still be confirmed with the artist or maker.',
      },
      {
        question: 'How can I save a palette and continue editing it later?',
        answer: 'Create a share link to preserve the selected template, six colors, lock states, character information and card background. Open the link to restore your palette without entering the colors again.',
      },
    ],
  },
  zh: {
    title: '兽设配色助手 - 在线兽设配色与配色卡制作 | Tool4Furry',
    h1: fursonaColorAdvisorCopy.zh.title,
    description: '在八种兽人角色模板上实时调整六色配色，体验 80 套预设与随机配色。自定义角色信息和背景，生成可下载、分享的兽设配色卡。',
    intro: '为你的兽设寻找合适的颜色。从主色、花纹到眼睛和点缀色，在角色立绘上实时观察配色效果，探索不同的颜色组合，并制作可用于约稿、兽装制作或个人收藏的配色参考卡。',
    features: [
      '**八种角色模板。** 提供狼、龙、美洲豹、虎、雪豹、鬣狗、鲨鱼和狮子，每种角色拥有独立的造型、花纹及颜色分区。',
      '**实时六色编辑。** 点击角色部位定位对应颜色，通过颜色选择器、HEX 输入或屏幕吸色调整颜色。',
      '**80 套预设配色。** 每个物种拥有经典、冰川、暮色、森林、柔和、暗色、霓虹、赤夜、王冠和潮汐十种独立配色。',
      '**配色探索。** 在当前风格内生成配色变体，或使用随机模式探索新的色相与明暗组合。',
      '**颜色锁定。** 保留已经确定的颜色，继续调整其他区域。支持撤销与重做。',
      '**个性化配色卡。** 添加角色名称、多行描述及自定义背景，将完整立绘与颜色信息生成一张配色卡。',
      '**导出与分享。** 下载 JPG、PNG 或 WebP 图片，复制配色信息，或通过分享链接恢复当前配色方案。',
    ],
    steps: [
      '**选择角色：** 从八种兽人模板中选择适合你的物种。',
      '**选择配色：** 尝试不同风格，或使用随机模式寻找新的配色灵感。',
      '**调整颜色：** 点击角色部位或对应色块进行编辑，锁定满意的颜色，继续探索其他区域。',
      '**制作配色卡：** 填写角色名称和描述，选择喜欢的卡片背景。',
      '**下载或分享：** 选择图片格式下载配色卡，也可以复制色值或分享可继续编辑的配色方案。',
    ],
    limitations: [
      '每个内置角色模板提供六个独立颜色槽位，颜色用途因物种而异。',
      '支持 HEX 色值输入，屏幕吸色功能取决于浏览器是否支持相应接口。',
      '配色卡以 1600 × 1000 像素导出，支持 JPG、PNG 和 WebP 格式。',
      '当前仅支持内置角色模板，不支持上传自定义兽设立绘进行自动换色。',
      '配色结果用于颜色设计参考，不替代包含多视图、体型及结构细节的完整兽设设定图。',
    ],
    faq: [
      {
        question: '兽设配色助手可以做什么？',
        answer: '你可以选择一个兽人角色模板，实时修改角色的六个颜色区域，观察不同配色在完整立绘上的效果，并将最终方案制作成配色参考卡。',
      },
      {
        question: '支持哪些兽人角色？',
        answer: '目前提供狼、龙、美洲豹、虎、雪豹、鬣狗、鲨鱼和狮子八种角色。每个角色都拥有独立的造型、花纹及颜色用途，例如龙的翼膜、鲨鱼的鳍和狮子的鬃毛。',
      },
      {
        question: '如何为兽设选择合适的颜色？',
        answer: '可以从经典配色或其他风格开始，先确定主色，再调整次色、花纹、眼睛等区域。锁定满意的颜色后，使用重新生成探索其他搭配，也可以直接手动输入喜欢的色值。',
      },
      {
        question: '重新生成和随机配色有什么区别？',
        answer: '在固定风格下，重新生成会保留主色及已锁定颜色，并基于当前风格生成配色变体。随机模式则探索更广泛的色彩关系和明暗组合，未锁定的主色也会参与生成。',
      },
      {
        question: '如何保留已经确定的颜色？',
        answer: '点击颜色旁边的锁定按钮即可。锁定后的颜色不会被手动编辑、风格切换或随机生成修改，解锁后可以继续调整。切换物种时会加载新角色的经典配色。',
      },
      {
        question: '可以上传自己的兽设图片进行换色吗？',
        answer: '目前不支持。工具使用内置的可换色矢量角色模板，你可以参考自己的兽设颜色进行手动编辑，或使用浏览器支持的屏幕吸色功能获取颜色。',
      },
      {
        question: '配色卡可以用于约稿或兽装制作吗？',
        answer: '可以将配色卡作为颜色参考提供给画师或兽装制作方。卡片包含角色立绘、颜色用途及准确的 HEX 色值。具体角色结构及实际材料颜色仍需与创作者或制作方确认。',
      },
      {
        question: '如何保存并继续编辑配色方案？',
        answer: '使用分享链接功能保存当前模板、六个色值、颜色锁定状态、角色信息及配色卡背景。打开链接即可恢复配色方案，无需重新输入颜色。',
      },
    ],
  },
} satisfies Record<keyof typeof fursonaColorAdvisorCopy, ToolPageContent>;
