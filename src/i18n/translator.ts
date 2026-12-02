export type PluralMessage = Readonly<{
  select: string;
  forms: Readonly<Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }>;
}>;

export type Message = string | PluralMessage;
export type MessageSource = Readonly<Record<string, Message>>;
export type MessageProjection = Readonly<Record<string, Readonly<{
  message: Message;
  locale?: string;
}>>>;

export type MessageValue = string | number | boolean | bigint | null | undefined;
type MessageValues = Readonly<Record<string, MessageValue>>;

type Placeholders<Template extends string> =
  string extends Template ? string :
  Template extends `${string}{${infer After}` ?
    After extends `{${infer Rest}` ? Placeholders<Rest> :
    After extends `${infer Name}}${infer Rest}` ? Name | Placeholders<Rest> : never :
  never;

type TextKeys<Entry extends Message> = Entry extends string ? Placeholders<Entry> :
  Entry extends PluralMessage ? Placeholders<Extract<Entry['forms'][keyof Entry['forms']], string>> : never;

type Selector<Entry extends Message> = Entry extends PluralMessage ? Entry['select'] : never;

export type MessageParams<Entry extends Message> = {
  readonly [Name in TextKeys<Entry> | Selector<Entry>]: Name extends Selector<Entry> ? number : MessageValue;
};

export type MessageKey<Source extends MessageSource> = Extract<keyof Source, string>;

export type MessageArgs<Source extends MessageSource, Key extends MessageKey<Source>> = string extends Key
  ? [params?: MessageValues]
  : keyof MessageParams<Source[NoInfer<Key>]> extends never ? [] : [params: MessageParams<Source[NoInfer<Key>]>];

export type Translate<Source extends MessageSource> = <Key extends MessageKey<Source>>(
  key: Key,
  ...args: MessageArgs<Source, Key>
) => string;

export function defineMessages<const Source extends MessageSource>(source: Source): Source {
  return source;
}

export function plural<const Param extends string, const Forms extends PluralMessage['forms']>(
  select: Param,
  forms: Forms,
): { readonly select: Param; readonly forms: Forms } {
  return { select, forms };
}

export const messageParamName = /^[A-Za-z][A-Za-z0-9_]*$/u;

type MessageToken = string | { param: string };

// Double braces are literals. Everything between single braces is a named parameter.
export function tokenizeMessage(template: string): readonly MessageToken[] {
  const tokens: MessageToken[] = [];
  let text = '';
  for (let index = 0; index < template.length; index++) {
    const char = template[index];
    if ((char === '{' || char === '}') && template[index + 1] === char) {
      text += char;
      index++;
    } else if (char === '{') {
      const end = template.indexOf('}', index + 1);
      if (end < 0) throw new Error('Unclosed message parameter');
      const param = template.slice(index + 1, end);
      if (!messageParamName.test(param)) throw new Error('Invalid message parameter');
      if (text) tokens.push(text);
      tokens.push({ param });
      text = '';
      index = end;
    } else if (char === '}') {
      throw new Error('Unmatched closing brace');
    } else {
      text += char;
    }
  }
  if (text) tokens.push(text);
  return tokens;
}

export type TranslatorOptions = {
  unavailable?: string;
  /** Optional development-only hook. It receives a message key and never user values. */
  onMissing?: (key: string) => void;
};

export function createTranslator<Source extends MessageSource>(
  locale: string,
  projection: MessageProjection,
  { unavailable = 'Text unavailable', onMissing }: TranslatorOptions = {},
): Translate<Source> {
  const diagnosed = onMissing ? new Set<string>() : undefined;
  const rules = new Map<string, Intl.PluralRules>();
  const patterns = new Map<string, readonly MessageToken[]>();
  function missing(key: string): string {
    if (onMissing && !diagnosed?.has(key)) {
      diagnosed?.add(key);
      onMissing(key);
    }
    return unavailable;
  }

  return (key, ...args) => {
    if (!Object.hasOwn(projection, key)) return missing(key);
    const { message, locale: messageLocale = locale } = projection[key];
    const params = args[0] as MessageValues | undefined;
    let template: string;
    if (typeof message === 'string') {
      template = message;
    } else {
      const count = params && Object.hasOwn(params, message.select) ? params[message.select] : undefined;
      if (typeof count !== 'number' || !Number.isFinite(count)) return missing(key);
      let rule = rules.get(messageLocale);
      if (!rule) {
        rule = new Intl.PluralRules(messageLocale);
        rules.set(messageLocale, rule);
      }
      template = message.forms[rule.select(count)] ?? message.forms.other;
    }

    let tokens = patterns.get(template);
    if (!tokens) {
      try {
        tokens = tokenizeMessage(template);
      } catch {
        return missing(key);
      }
      patterns.set(template, tokens);
    }

    let text = '';
    for (const token of tokens) {
      if (typeof token === 'string') {
        text += token;
      } else {
        if (!params || !Object.hasOwn(params, token.param)) return missing(key);
        text += String(params[token.param]);
      }
    }
    return text;
  };
}
