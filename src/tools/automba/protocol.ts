/**
 * Contract between the AutoMBA workbench and its Worker. The Worker runs the
 * compiled Go engine, so every engine diagnostic arrives as a stable code and
 * the interface owns the display text.
 */
export type BitWidth = 8 | 16 | 32 | 64;
export type SimplifyMode = 'normal' | 'iterate' | 'deep' | 'refs';

export const bitWidths: readonly BitWidth[] = [8, 16, 32, 64];
export const simplifyModes: readonly SimplifyMode[] = ['normal', 'iterate', 'deep', 'refs'];

/** Engine input bound: the Go engine refuses larger fragments itself. */
export const maxInputLength = 512 * 1024;

export type EngineSettings = {
  width: BitWidth;
  mode: SimplifyMode;
  roots: string;
  preserveSideEffects: boolean;
  deadCode: boolean;
  extendedC: boolean;
  signed: boolean;
  cse: boolean;
  impureCalls: string;
  verify: boolean;
};

export type EngineIssue = { code: string; detail?: string };

export type EngineVerification = {
  status: 'passed' | 'failed' | 'skipped';
  cases: number;
  code?: string;
  symbol?: string;
  sample?: number;
  original?: string;
  simplified?: string;
  /** Engine values that accompany the code, such as unchecked names. */
  detail?: string;
};

export type EngineDefinition = {
  name: string;
  source: string;
  simplified: string;
  reason: string;
  removed?: boolean;
  line: number;
};

export type EngineStep = {
  line: number;
  before: string;
  after: string;
  reason: string;
  removed?: boolean;
};

export type EngineResult = {
  output: string;
  error?: EngineIssue;
  changed: boolean;
  statements: number;
  simplified: number;
  merged: number;
  passes: number;
  warnings?: EngineIssue[];
  verification?: EngineVerification;
  definitions?: EngineDefinition[];
  steps?: EngineStep[];
};

export type EngineRequest = EngineSettings & { code: string };

export type WorkerRequest = { kind: 'simplify'; id: number } & EngineRequest;

export type WorkerResponse =
  | { kind: 'result'; id: number; result: EngineResult }
  | { kind: 'failure'; id: number };

export const defaultSettings: EngineSettings = {
  width: 32,
  mode: 'normal',
  roots: 'a1;y',
  preserveSideEffects: false,
  deadCode: false,
  extendedC: true,
  signed: true,
  cse: false,
  impureCalls: '',
  verify: false,
};

/** Decompiler-style snippet that the default settings actually simplify. */
export const exampleCode = `a1 = ((~v17 & 0x780080C0 | v17 & 0x1D02200 | 0x2280110) ^ 0xFC07DCEF) & 0xA0512020;
y = a1 + 1 ^ 0xFF;`;

export function isBitWidth(value: unknown): value is BitWidth {
  return bitWidths.includes(value as BitWidth);
}

export function isSimplifyMode(value: unknown): value is SimplifyMode {
  return simplifyModes.includes(value as SimplifyMode);
}
