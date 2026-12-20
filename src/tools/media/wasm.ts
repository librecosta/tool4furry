export async function supportsAudioWasm() {
  try {
    // Compile a small i8x16.splat module to check SIMD and Worker CSP together.
    await WebAssembly.compile(Uint8Array.of(
      0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123,
      3, 2, 1, 0, 10, 8, 1, 6, 0, 65, 0, 253, 15, 11,
    ));
    return true;
  } catch { return false; }
}
