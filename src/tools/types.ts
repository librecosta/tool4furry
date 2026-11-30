import type { Locale } from '../i18n/locale';
import type { Localized } from '../i18n/localized';
import type { Region } from '../config/region';
import type { RoleId } from '../site/roles';
import type {
  DomainId,
  GroupId,
  AudienceId,
  ContextId,
} from '../site/taxonomy';
export type WorkspaceMode = 'canvas' | 'form' | 'batch' | 'custom';
export type ToolDefinition = {
  id: string;
  slug: string;
  category: DomainId;
  group: GroupId;
  roles?: readonly RoleId[];
  audiences?: readonly AudienceId[];
  contexts?: readonly ContextId[];
  mode: WorkspaceMode;
  status: 'draft' | 'published';
  regions: readonly Region[];
  copy: Localized<{ title: string; description: string; summary?: string }>;
};
export type ToolProps = { region: Region; locale: Locale };
