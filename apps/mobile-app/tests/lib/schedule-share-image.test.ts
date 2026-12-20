import { downloadAgendaShareImage } from '../../lib/schedule-share-image';

const oldFetch = global.fetch;
const oldImage = global.Image;
const oldReader = global.FileReader;
const oldDocument = global.document;
let anchor: { href: string; download: string; click: jest.Mock };
let canvasContext: { drawImage: jest.Mock };

beforeEach(() => {
  anchor = { href: '', download: '', click: jest.fn() };
  canvasContext = { drawImage: jest.fn() };
});

afterEach(() => {
  global.fetch = oldFetch;
  global.Image = oldImage;
  global.FileReader = oldReader;
  global.document = oldDocument;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it('inlines remote SVG images, rasterizes to PNG and releases temporary URLs', async () => {
  const createElement = jest.fn((tag: string) => {
    if (tag === 'a') return anchor as any;
    if (tag === 'canvas') return {
      width: 0,
      height: 0,
      getContext: () => canvasContext,
      toBlob: (done: (blob: Blob | null) => void) => done(new Blob(['png'], { type: 'image/png' })),
    } as any;
    return {} as any;
  });
  global.document = { createElement } as any;
  const createObjectUrl = jest.spyOn(URL, 'createObjectURL').mockReturnValueOnce('blob:svg').mockReturnValueOnce('blob:png');
  const revoke = jest.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
  global.fetch = jest.fn(async (input: RequestInfo | URL) => String(input) === 'https://assets.test/card.svg'
    ? { ok: true, status: 200, text: async () => '<svg href="https://assets.test/photo.png" />' } as Response
    : { ok: true, status: 200, blob: async () => new Blob(['photo']) } as Response);
  global.FileReader = class {
    result: string | ArrayBuffer | null = 'data:image/png;base64,cGhvdG8=';
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    readAsDataURL() { this.onload?.(); }
  } as any;
  global.Image = class {
    naturalWidth = 800;
    naturalHeight = 1000;
    crossOrigin = '';
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(_value: string) { this.onload?.(); }
  } as any;
  jest.useFakeTimers();

  await downloadAgendaShareImage('https://assets.test/card.svg', 'agenda.png');

  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(createObjectUrl).toHaveBeenCalledTimes(2);
  expect(canvasContext.drawImage).toHaveBeenCalled();
  expect(anchor.href).toBe('blob:png');
  expect(anchor.download).toBe('agenda.png');
  expect(anchor.click).toHaveBeenCalled();
  expect(revoke).toHaveBeenCalledWith('blob:svg');
  jest.advanceTimersByTime(1000);
  expect(revoke).toHaveBeenCalledWith('blob:png');
});

it('falls back to the SVG when the source cannot be fetched or rasterized', async () => {
  global.document = { createElement: jest.fn((tag: string) => tag === 'a' ? anchor as any : {} as any) } as any;
  global.fetch = jest.fn(async () => ({ ok: false, status: 503 }) as Response);
  await downloadAgendaShareImage('https://assets.test/card.svg', 'agenda.png');
  expect(anchor.href).toBe('https://assets.test/card.svg');
  expect(anchor.download).toBe('agenda.svg');
  expect(anchor.click).toHaveBeenCalled();
});
