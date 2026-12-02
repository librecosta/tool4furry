import { fail } from '../general/bounds';
import { outputLimit } from './settings';
import { jsonIssue, parseJson, type JsonDocument } from '../json-formatter/core';

export function validUnicode(text: string) {
  if (/[\uD800-\uDFFF]/u.test(text))
    fail("csv-json-converter.inputContainsAnUnpairedSurrogateThatCannot");
  return text;
}

export function jsonRows(text: string, flatten: boolean) {
  let doc: JsonDocument;
  try {
    doc = parseJson(text);
  } catch (error) {
    const issue = jsonIssue(error);
    if (issue.code === 'inputLimit') fail("csv-json-converter.jsonInputIsLimitedTo16Mi");
    if (issue.code === 'nodeLimit') fail("csv-json-converter.jsonExceeds500000ParsedNodes");
    if ('line' in issue) fail("csv-json-converter.invalidJsonAtLineColumn", { line: (issue.line), column: (issue.column) });
    throw error;
  }
  const { nodes, source } = doc;
  const names = new Map<number, string>();
  for (const node of nodes) {
    if (node.kind !== 'object') continue;
    const seen = new Set<string>();
    for (const id of node.children!) {
      const name: string = JSON.parse(source.slice(...nodes[id].key!));
      if (seen.has(name)) fail("csv-json-converter.duplicateJsonProperty", { value: (JSON.stringify(name)) });
      seen.add(name);
      names.set(id, name);
    }
  }

  const cell = (id: number): string => {
    const node = nodes[id];
    const raw = source.slice(node.from, node.to);
    if (node.kind === 'null') return '';
    if (node.kind === 'string') return validUnicode(JSON.parse(raw));
    return raw;
  };
  const root = nodes[0];
  const records = root.kind === 'object' ? [0] : root.kind === 'array' ? root.children! : undefined;
  const first = records?.length ? nodes[records[0]].kind : 'object';
  if (!records || (first !== 'array' && first !== 'object') || records.some(id => nodes[id].kind !== first))
    return fail("csv-json-converter.useAJsonObjectAnArrayOf");

  if (first === 'array') {
    const width = nodes[records[0]].children!.length;
    if (!width) noColumns();
    const bad = records.findIndex(id => nodes[id].children!.length !== width);
    if (bad !== -1) rowWidthError(bad + 1, width, nodes[records[bad]].children!.length);
    return {
      columns: Array.from({ length: width }, (_, index) => columnName(index)),
      records: records.length,
      *rows() {
        for (const id of records) yield nodes[id].children!.map(cell);
      },
    };
  }

  const columns = new Map<string, string | undefined>();
  let headerUnits = 0;
  const entries = records.map(id => {
    const fields = new Map<string, number>();
    const stack = [{ ids: nodes[id].children!, next: 0, prefix: '', path: '' }];
    while (stack.length) {
      const frame = stack[stack.length - 1];
      if (frame.next === frame.ids.length) {
        stack.pop();
        continue;
      }
      const child = frame.ids[frame.next++];
      const key = validUnicode(names.get(child)!);
      const name = frame.prefix + key;
      const path = flatten ? frame.path + JSON.stringify(key) : undefined;
      if (flatten && nodes[child].kind === 'object' && nodes[child].children!.length) {
        stack.push({ ids: nodes[child].children!, next: 0, prefix: name + '.', path: path! });
        continue;
      }
      if (fields.has(name) || (columns.has(name) && columns.get(name) !== path)) {
        fail("csv-json-converter.flattenedFieldPathCollisionAt", { value: (JSON.stringify(name)) });
      }
      if (!columns.has(name)) {
        headerUnits += name.length + 1;
        if (headerUnits > outputLimit)
          fail("csv-json-converter.theFlattenedHeadersExceedTheResourceBudget");
        columns.set(name, path);
      }
      fields.set(name, child);
    }
    return fields;
  });
  if (records.length && !columns.size) noColumns();
  const headers = [...columns.keys()];
  return {
    columns: headers,
    records: records.length,
    *rows() {
      for (const fields of entries) yield headers.map(name => {
        const id = fields.get(name);
        return id === undefined ? '' : cell(id);
      });
    },
  };
}

export const columnName = (index: number) => 'column_' + (index + 1);

function noColumns(): never {
  return fail("csv-json-converter.recordsHaveNoColumnsToExport");
}

export function rowWidthError(record: number, expected: number, actual: number): never {
  return fail("csv-json-converter.recordHasFieldsExpected", { record, actual, expected });
}
