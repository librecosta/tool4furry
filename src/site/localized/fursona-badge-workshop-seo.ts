import type { ToolPageContent } from '../tool-content';
import { fursonaBadgeWorkshopCopy } from './fursona-badge-workshop-copy';

export const fursonaBadgeWorkshopContent = {
  en: {
    title: 'Fursona Badge Maker & 3D Preview | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.en.title,
    description: 'Create custom furry convention badges with double-sided templates, character cutouts, creative QR codes and lanyards. Preview in 3D and export high-resolution PNG artwork.',
    intro: 'Start with your character artwork and design a badge that feels like your own. Create a rectangular or custom-shaped fursona badge, design both sides, customize the lanyard and hardware, and explore different surface finishes in an interactive 3D workspace before exporting your artwork.',
    features: [
      '**Rectangular and silhouette badges.** Create portrait or landscape rectangular badges, or generate a custom outline from transparent character artwork. Adjust physical dimensions, thickness, outline margins and nameplate placement.',
      '**Double-sided badge design.** Choose from five front-side and three back-side templates, including minimal artwork, portraits, character profiles, full-bleed posters, character displays and QR contact layouts. Import complete badge artwork if you already have a design.',
      '**Artwork and backgrounds.** Import your own character images, adjust their composition and scale, customize image frames where supported, and choose curated backgrounds, custom images and colors.',
      '**Automatic background removal.** Use fast or detailed browser-based models to prepare transparent character artwork for badge designs and custom silhouettes.',
      '**Creative QR codes.** Encode links or plain text with nine QR styles and customizable colors. Use your own image with the image halftone style, or customize two independent QR codes in the dual-code template.',
      '**Personalized lanyards.** Design both sides of the ribbon with solid colors, stripes, text or repeating images. Adjust its dimensions and choose a ring, swivel hook or lobster clasp.',
      '**Live 3D preview.** Rotate and inspect your badge and lanyard with five surface finishes: glossy, matte, frosted, grain and rubber. Explore their appearance under different lighting conditions.',
      '**High-resolution exports.** Preview the actual output before downloading badge artwork, full-length lanyard designs or a 3D product render. Export both sides together as a ZIP archive.',
    ],
    steps: [
      '**Choose a badge shape:** Start with a rectangular badge or generate a custom silhouette from transparent character artwork. Adjust the dimensions and physical properties.',
      '**Design both sides:** Choose templates, add character artwork, text and QR codes, and customize the backgrounds and colors.',
      '**Customize the lanyard:** Set the ribbon dimensions, design its inner and outer surfaces, and choose the hardware type and metal color.',
      '**Inspect the 3D product:** Rotate, pan and zoom to explore the finished design under different surface finishes and lighting conditions.',
      '**Preview and export:** Select the artwork or product render you need, inspect the output preview, and download the PNG files or a double-sided ZIP archive.',
    ],
    limitations: [
      'Custom silhouettes depend on the transparency and shape of the source artwork. Background removal can prepare opaque images, while complex silhouettes may require adjustments to the outline margin and smoothing.',
      'The 3D preview requires WebGL support. Background removal downloads model resources when first used, and processing speed depends on your device.',
      'Badge and lanyard artwork is exported at 300 PPI, while product renders have a 2400-pixel long edge. Practical image sizes depend on browser and device resources.',
      'Creative QR code readability depends on the style, color contrast, background, printed size and surface finish. Test your design with a phone before production.',
      'The workshop provides fixed-layout templates and complete artwork import rather than a freeform layer editor, professional prepress software or manufacturing-ready CAD files.',
      'The 3D materials and physical structure are visual references. Confirm dimensions, cutting requirements, hole placement, printed colors and hardware specifications with your manufacturer.',
    ],
    faq: [
      {
        question: 'Q: What can I create with Fursona Badge Workshop?',
        answer: 'You can design badges for furry conventions, fursuit events, social gatherings or personal collections. Create a rectangular badge or a custom-shaped character badge, customize its lanyard, and inspect the finished design in 3D.',
      },
      {
        question: 'Q: How do I make a custom-shaped badge from my fursona artwork?',
        answer: 'Select the silhouette shape in the 3D workspace and import transparent character artwork. The tool generates an outline from the character. If your image has a solid background, use background removal first, then adjust the outline margin, smoothing and nameplate placement.',
      },
      {
        question: 'Q: Can I design the front and back separately?',
        answer: 'Yes. Both sides share the same physical badge shape, but their templates, artwork, text, backgrounds and supported QR content can be edited independently. You can also import complete artwork for either side.',
      },
      {
        question: 'Q: What can I put in a badge QR code?',
        answer: 'QR codes can contain links or plain text, making them useful for personal websites, social profiles, portfolios and other contact information. Choose a creative style and color, then test the code with your phone before printing.',
      },
      {
        question: 'Q: Can the inside and outside of the lanyard have different designs?',
        answer: 'Yes. Each side supports solid colors, stripes, typography and repeating image patterns. The inner side can also reuse the outer design. Both sides can be exported separately.',
      },
      {
        question: 'Q: Can I preview different badge materials?',
        answer: 'Yes. The 3D workspace includes glossy, matte, frosted, grain and rubber finishes, along with different lighting conditions, physical thicknesses, lanyards and metallic hardware.',
      },
      {
        question: 'Q: Can I send the exported artwork to a badge manufacturer?',
        answer: "Yes, as artwork or design references. Badge faces and lanyard designs are exported as PNG images at 300 PPI, based on the selected physical dimensions. Confirm the manufacturer's file, cutting and printing requirements before placing an order.",
      },
      {
        question: 'Q: Is my character artwork uploaded to a server?',
        answer: 'No. Image editing, silhouette generation, QR creation, background removal, 3D rendering and exporting take place locally in your browser. Tool resources such as curated images and background removal models are downloaded when needed.',
      },
    ],
  },
  zh: {
    title: '兽牌工坊 - 在线兽牌设计与 3D 预览 | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.zh.title,
    description: '在线制作兽牌与兽展胸牌，支持矩形和角色轮廓、双面模板、创意二维码及挂绳印花设计。实时预览三维材质与连接件，导出高清牌面、挂绳图案和成品效果图。',
    intro: '从一张角色立绘开始，设计属于你的兽牌。选择矩形或角色轮廓，编辑正反面图案，搭配挂绳、连接件及表面工艺，在三维工作台中观察成品效果，并将设计导出为可供制作参考的高清图片。',
    features: [
      '**矩形与角色轮廓。** 支持横版和竖版矩形兽牌，也可以根据透明角色素材生成异形轮廓，调整实体尺寸、厚度、外缘留边及文字底板位置。',
      '**双面牌面设计。** 提供五套正面模板及三套背面模板，涵盖极简主视觉、肖像、图文身份、全幅海报、立绘展示及二维码联络。也支持直接导入完整设计图。',
      '**图片与背景。** 导入自己的角色图片，调整构图、缩放及适用模板的图片区尺寸，选择精选背景、自定义图片与颜色。',
      '**自动抠图。** 使用浏览器端快速或精细模型移除图片背景，为角色立绘和轮廓兽牌准备透明素材。',
      '**创意二维码。** 支持普通文字与链接，提供九种二维码样式及自定义颜色。图像半调样式可以使用自己的图片，双码模板支持分别编辑两个二维码。',
      '**个性化挂绳。** 独立设计织带内外侧的纯色、条纹、文字及重复图案，调整物理规格，并选择圆环扣、旋转挂扣或龙虾扣。',
      '**实时三维预览。** 从不同角度观察兽牌与挂绳，体验光面、哑面、细磨砂、颗粒和橡胶五种表面质感，以及不同灯光下的反射效果。',
      '**高清素材导出。** 在导出前查看真实产物预览，下载正反面图案、完整挂绳印花或三维成品效果图。双面素材可自动打包为 ZIP。',
    ],
    steps: [
      '**选择兽牌形状：** 使用矩形牌面，或导入透明角色图片生成异形轮廓，调整尺寸及实体规格。',
      '**设计正反面：** 选择适合的牌面模板，添加角色名称、文字、图片及二维码，调整背景和配色。',
      '**设计挂绳：** 设置织带尺寸及内外侧印花，选择连接件类型与金属颜色。',
      '**观察三维成品：** 旋转、平移和缩放兽牌，切换表面工艺与灯光，检查整体设计效果。',
      '**预览并导出：** 选择需要的交付内容，确认实际预览后下载高清 PNG 或双面 ZIP 文件。',
    ],
    limitations: [
      '角色轮廓依赖图片的透明通道及有效主体。不透明图片可以先使用自动抠图功能处理，复杂轮廓可能需要调整留边和平滑程度。',
      '三维预览依赖浏览器的 WebGL 支持。自动抠图首次使用时需要下载模型资源，实际处理速度取决于设备性能。',
      '牌面及挂绳印花采用 300 PPI 像素密度导出，成品效果图的长边为 2400 像素。实际可处理的图片尺寸受浏览器及设备资源影响。',
      '创意二维码的识读效果与样式、颜色对比、背景、印刷尺寸及表面工艺有关，建议使用手机扫描确认。',
      '当前提供固定版式模板及完整设计图导入，不提供自由图层编辑、专业印前排版或可生产的三维 CAD 文件。',
      '三维材质和实体结构用于视觉设计参考，不代表实际制造规格。制作前应与商家确认尺寸、裁切、孔位、印刷颜色及连接件要求。',
    ],
    faq: [
      {
        question: 'Q：兽牌工坊可以制作什么？',
        answer: '你可以设计用于兽展、兽装活动、社交交流或个人收藏的兽牌，包括矩形胸牌和依据角色立绘生成的异形挂牌，同时设计配套挂绳并观察三维成品效果。',
      },
      {
        question: 'Q：如何使用自己的兽设图片制作异形兽牌？',
        answer: '在三维工作区选择角色轮廓，导入带透明背景的角色图片，工具会根据主体生成实体轮廓。如果图片没有透明背景，可以先使用自动抠图，再调整外缘留边、平滑程度及文字底板位置。',
      },
      {
        question: 'Q：可以分别设计兽牌的正面和背面吗？',
        answer: '可以。正反面共用同一个实体形状，但图案、模板、文字、背景及适用的二维码内容可以独立编辑。也可以直接导入自己已经设计好的完整牌面。',
      },
      {
        question: 'Q：兽牌上的二维码可以链接到哪些内容？',
        answer: '二维码支持普通文字及链接，可以用于个人主页、社交媒体、作品集或其他联系入口。你可以选择创意样式及颜色，并在导出前使用手机测试识读效果。',
      },
      {
        question: 'Q：挂绳的内侧和外侧可以使用不同图案吗？',
        answer: '可以。内外侧分别支持纯色、条纹、文字和图案印花，也可以让内侧复用外侧设计。两面的最终图案可以分别导出。',
      },
      {
        question: 'Q：可以预览不同材质的兽牌吗？',
        answer: '可以。三维工作台提供光面、哑面、细磨砂、颗粒和橡胶五种表面工艺，并支持不同灯光、实体厚度、挂绳和金属连接件的观察。',
      },
      {
        question: 'Q：导出的图片可以交给商家制作实体兽牌吗？',
        answer: '可以作为制作素材或设计参考。兽牌正反面及挂绳印花以 300 PPI 的像素密度输出 PNG 图片，并保留实际设计尺寸关系。正式制作前仍需确认商家的文件、裁切及印刷要求。',
      },
      {
        question: 'Q：我的角色图片会上传到服务器吗？',
        answer: '不会。图片编辑、轮廓生成、二维码制作、自动抠图、三维渲染及导出均在浏览器本地完成。精选素材和抠图模型等工具资源按需从网络加载。',
      },
    ],
  },
} satisfies Record<keyof typeof fursonaBadgeWorkshopCopy, ToolPageContent>;
