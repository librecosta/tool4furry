import type { APIRoute, GetStaticPaths } from 'astro';
import { region } from '../../config/site';
import { getAvailableTools } from '../../tools/registry';
import { renderStyleThumbnail } from '../../tools/qr-code-generator/rendering/artwork';
import { styleIds, styleRegistry, type StyleId } from '../../tools/qr-code-generator/styles/catalog';

export const getStaticPaths = (() => {
  if (!getAvailableTools(region, import.meta.env.DEV).some(tool => tool.id === 'qr-code-generator')) return [];
  return styleIds.map(style => ({
    params: { style },
    props: { style },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const style = styleRegistry[props.style as StyleId];
  return new Response(renderStyleThumbnail({ id: style.id, revision: style.revision }), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
};
