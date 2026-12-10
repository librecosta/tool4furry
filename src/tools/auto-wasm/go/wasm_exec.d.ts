// The vendored Go runtime glue is a classic script: importing it installs the
// Go constructor and the small runtime shims on globalThis and exports nothing.
export {};

declare global {
  // eslint-disable-next-line no-var
  var Go:
    | (new () => {
        importObject: WebAssembly.Imports;
        run(instance: WebAssembly.Instance): Promise<void>;
      })
    | undefined;
  // eslint-disable-next-line no-var
  var autoWasmApi: { simplify(payload: string): string } | undefined;
  // eslint-disable-next-line no-var
  var autoWasmReady: boolean | undefined;
}
