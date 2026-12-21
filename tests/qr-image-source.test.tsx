// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { halftoneEngine, type HalftoneBody } from '../src/tools/qr-code-generator/engines/halftone/index';
import { useQrImageSource } from '../src/tools/qr-code-generator/engines/halftone/use-image-source';
import { decodeQrImage } from '../src/tools/qr-code-generator/qr-image';
import './fixtures/react-cleanup';
import * as qrCodeGeneratorMessages from '../src/i18n/resources/qr-code-generator';
import * as uiCreativeAssetsMessages from '../src/i18n/resources/ui-creative-assets';
import { installTestMessages } from './fixtures/messages';

installTestMessages([qrCodeGeneratorMessages, uiCreativeAssetsMessages]);

vi.mock('../src/tools/qr-code-generator/qr-image', async importOriginal => ({
  ...(await importOriginal<typeof import('../src/tools/qr-code-generator/qr-image')>()),
  decodeQrImage: vi.fn(),
}));

const local: HalftoneBody = { ...halftoneEngine.defaults, source: { kind: 'local' } };

afterEach(() => vi.resetAllMocks());

it('ignores a replaced image and reuses the active bitmap when adjustment controls change', async () => {
  const initialFile = new File(['first'], 'first.png');
  const nextFile = new File(['second'], 'second.png');
  let resolvePrevious: (bitmap: ImageBitmap) => void = () => undefined;
  const oldClose = vi.fn();
  const newClose = vi.fn();
  const decode = vi.mocked(decodeQrImage);
  decode.mockImplementationOnce(() => new Promise(resolve => { resolvePrevious = bitmap => resolve({ bitmap, firstFrame: false }); }));
  decode.mockResolvedValueOnce({ bitmap: { close: newClose } as unknown as ImageBitmap, firstFrame: false });
  const { result, rerender, unmount } = renderHook(
    ({ body }: { body: HalftoneBody }) => useQrImageSource(body, undefined, 'en'),
    { initialProps: { body: local } },
  );
  expect(result.current.status).toBe('error');
  act(() => result.current.setLocalFile(initialFile));
  expect(result.current.status).toBe('pending');
  const initialSignal = decode.mock.calls[0][2];
  act(() => result.current.setLocalFile(nextFile));
  expect(initialSignal.aborted).toBe(true);
  await waitFor(() => expect(result.current.status).toBe('ready'));
  await act(async () => resolvePrevious({ close: oldClose } as unknown as ImageBitmap));
  expect(oldClose).toHaveBeenCalledOnce();
  expect(result.current.name).toBe(nextFile.name);
  rerender({ body: { ...local, brightness: 0.5, contrast: -0.25, fit: 'contain', zoom: 2 } });
  expect(decode).toHaveBeenCalledTimes(2);
  decode.mockRejectedValueOnce(new Error('decode'));
  const commit = vi.fn();
  await act(async () => result.current.setLocalFile(initialFile, commit));
  expect(commit).not.toHaveBeenCalled();
  expect(result.current.name).toBe(nextFile.name);
  expect(result.current.status).toBe('ready');
  expect(newClose).not.toHaveBeenCalled();
  unmount();
  expect(newClose).toHaveBeenCalledOnce();
});
