export const platformSizes = [
  { id: 'qq', name: 'avatar-cropper.platform.qq', size: 640 },
  { id: 'wechat', name: 'avatar-cropper.platform.wechat', size: 640 },
  { id: 'bilibili', name: 'avatar-cropper.platform.bilibili', size: 300 },
  { id: 'weibo', name: 'avatar-cropper.platform.weibo', size: 180 },
  { id: 'douyin', name: 'avatar-cropper.platform.douyin', size: 400 },
  { id: 'xiaohongshu', name: 'avatar-cropper.platform.xiaohongshu', size: 400 },
  { id: 'discord', name: 'avatar-cropper.platform.discord', size: 512 },
  { id: 'telegram', name: 'avatar-cropper.platform.telegram', size: 512 },
  { id: 'steam', name: 'avatar-cropper.platform.steam', size: 184 },
  { id: 'x', name: 'avatar-cropper.platform.x', size: 400 },
  { id: 'github', name: 'avatar-cropper.platform.github', size: 500 },
  { id: 'twitch', name: 'avatar-cropper.platform.twitch', size: 256 },
  { id: 'youtube', name: 'avatar-cropper.platform.youtube', size: 800 },
  { id: 'instagram', name: 'avatar-cropper.platform.instagram', size: 320 },
  { id: 'facebook', name: 'avatar-cropper.platform.facebook', size: 320 },
  { id: 'slack', name: 'avatar-cropper.platform.slack', size: 512 },
  { id: 'linkedin', name: 'avatar-cropper.platform.linkedin', size: 400 },
] as const;

export type AvatarPlatform = typeof platformSizes[number]['id'];
