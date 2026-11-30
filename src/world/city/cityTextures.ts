import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

export interface CityTextureSet {
  asphaltMap: CanvasTexture;
  paverMap: CanvasTexture;
  facadeColorMap: CanvasTexture;
  facadeEmissiveMap: CanvasTexture;
  solarMap: CanvasTexture;
}

let cachedTextures: CityTextureSet | null = null;

function createAsphaltTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#151922';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i += 1) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const tone = 18 + ((i * 29) % 16);
      ctx.fillStyle = `rgb(${tone}, ${tone + 3}, ${tone + 9})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function createPaverTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e2532';
    ctx.fillRect(0, 0, 256, 256);
    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const shade = 34 + (((x + y) / step) % 3) * 4;
        ctx.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 17})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function createFacadeTextures(): {
  colorMap: CanvasTexture;
  emissiveMap: CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = 256;
  emissiveCanvas.height = 512;
  const eCtx = emissiveCanvas.getContext('2d');

  if (cCtx && eCtx) {
    cCtx.fillStyle = '#0f1726';
    cCtx.fillRect(0, 0, 256, 512);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, 256, 512);

    const cols = 8;
    const rows = 16;
    const cellW = 256 / cols;
    const cellH = 512 / rows;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = c * cellW;
        const y = r * cellH;
        const hash = (r * 31 + c * 17) % 11;

        // Subtle glass pane gradient tint
        cCtx.fillStyle = hash < 4 ? '#1d324d' : hash < 8 ? '#15253b' : '#243c5a';
        cCtx.fillRect(x + 3, y + 4, cellW - 6, cellH - 8);

        // Interior warm/cool lit office windows
        if (hash === 2 || hash === 6 || hash === 9) {
          eCtx.fillStyle = hash === 9 ? '#bae6fd' : hash === 6 ? '#38bdf8' : '#fde68a';
          eCtx.fillRect(x + 4, y + 5, cellW - 8, cellH - 10);
        }
      }
      // Horizontal floor spandrel mullion
      cCtx.fillStyle = '#0b101a';
      cCtx.fillRect(0, r * cellH, 256, 3);
    }
  }

  const colorMap = new CanvasTexture(colorCanvas);
  colorMap.wrapS = RepeatWrapping;
  colorMap.wrapT = RepeatWrapping;
  colorMap.colorSpace = SRGBColorSpace;

  const emissiveMap = new CanvasTexture(emissiveCanvas);
  emissiveMap.wrapS = RepeatWrapping;
  emissiveMap.wrapT = RepeatWrapping;
  emissiveMap.colorSpace = SRGBColorSpace;

  return { colorMap, emissiveMap };
}

function createSolarTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0d1b36';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 128; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function getCityTextures(): CityTextureSet {
  if (cachedTextures) return cachedTextures;
  const facade = createFacadeTextures();
  cachedTextures = {
    asphaltMap: createAsphaltTexture(),
    paverMap: createPaverTexture(),
    facadeColorMap: facade.colorMap,
    facadeEmissiveMap: facade.emissiveMap,
    solarMap: createSolarTexture(),
  };
  return cachedTextures;
}
