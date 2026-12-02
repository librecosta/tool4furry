import { compile } from 'sass-embedded';

// Read the actual compiled source of truth; never maintain a second color table.
export const themeCSS = compile('src/styles/tokens.scss').css;
function declarations(selector: string): Record<string, string> {
  const block = themeCSS.slice(themeCSS.indexOf(selector)).match(/\{([^}]+)\}/)?.[1];
  if (!block) throw new Error(`Missing native theme: ${selector}`);
  return Object.fromEntries([...block.matchAll(/--t4f-([\w-]+):\s*([^;]+);/g)].map(([, key, value]) => [
    key.replace(/-([a-z\d])/g, (_, c: string) => c.toUpperCase()),
    value.replace(/\s+/g, '').replace(/^#[a-f\d]+$/i, hex => hex.toUpperCase()),
  ]));
}
function resolve(values: Record<string, string>) {
  const variable = /var\(--(?:t4f-)?([\w-]+)(?:,([^()]+))?\)/g;
  const resolveValue = (value: string): string => value.replace(variable, (_, name: string, fallback?: string) => {
    const key = name.replace(/-([a-z\d])/g, (_, char: string) => char.toUpperCase());
    const next = values[key] ?? fallback;
    if (!next) throw new Error(`Missing theme variable: ${name}`);
    return resolveValue(next);
  });
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [
    key, resolveValue(value).replace(/^#[\da-f]+$/i, color => color.toUpperCase()),
  ]));
}

export const darkDeclarations = declarations(':root');
export const lightDeclarations = declarations('html[data-appearance=light]');
export const darkValues = resolve(darkDeclarations);
export const lightValues = resolve({ ...darkDeclarations, ...lightDeclarations });
