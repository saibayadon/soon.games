const BAYER = Float32Array.from(
  [
    0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
    14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
    51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55,
    23, 61, 29, 53, 21,
  ],
  (order) => (order + 0.5) / 64,
);
const threshold = (x: number, y: number) => BAYER[((y & 7) << 3) | (x & 7)]!;

const LEVELS = 4;

const DEVELOP_MS = 260;
const LIGHT_MS = 200;
const FADE_MS = 260;

type Rgb = [number, number, number];

type Plate = {
  width: number;
  height: number;
  grey: Float32Array;
  colour: Uint32Array;
};

export type ImagePrint = {
  light: (lit: boolean) => void;
  stop: () => void;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const pack = (r: number, g: number, b: number) =>
  ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;

// The CSS minifier turns #ffffff into #fff.
function toRgb(color: string): Rgb {
  const n = Number.parseInt(color.trim().slice(1), 16);
  return color.trim().length === 4
    ? [((n >> 8) & 15) * 17, ((n >> 4) & 15) * 17, (n & 15) * 17]
    : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const luminance = (r: number, g: number, b: number) =>
  0.299 * r + 0.587 * g + 0.114 * b;

function makePlate(
  image: HTMLImageElement,
  width: number,
  height: number,
): Plate {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.imageSmoothingQuality = "high";

  const scale = Math.max(width / image.width, height / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  const { data } = context.getImageData(0, 0, width, height);

  const size = width * height;
  const light = new Float32Array(size);
  const histogram = new Uint32Array(256);
  for (let i = 0; i < size; i++) {
    const l = luminance(data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!);
    light[i] = l;
    histogram[l | 0]!++;
  }

  const ignore = size * 0.03;
  let low = 0;
  let high = 255;
  for (let n = 0; low < 254 && (n += histogram[low]!) < ignore;) low++;
  for (let n = 0; high > low + 1 && (n += histogram[high]!) < ignore;) high--;
  const range = Math.max(24, high - low);

  const grey = new Float32Array(size);
  const colour = new Uint32Array(size);
  const top = LEVELS - 1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const around =
        (light[x > 0 ? i - 1 : i]! +
          light[x < width - 1 ? i + 1 : i]! +
          light[y > 0 ? i - width : i]! +
          light[y < height - 1 ? i + width : i]!) /
        4;
      const edge = (light[i]! - around) * 0.9;
      grey[i] = clamp((light[i]! + edge - low) / range);

      const t = threshold(x, y);
      const step = (value: number) =>
        (Math.floor(clamp((value + edge * 0.5) / 255) * top + t) / top) * 255;
      colour[i] = pack(
        step(data[i * 4]!),
        step(data[i * 4 + 1]!),
        step(data[i * 4 + 2]!),
      );
    }
  }

  return { width, height, grey, colour };
}

function stamp(
  canvas: HTMLCanvasElement,
  { width, height, grey, colour }: Plate,
  ink: Rgb,
  developed: number,
  coloured: number,
) {
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(width, height);
  const pixels = new Uint32Array(image.data.buffer);
  const inked = pack(...ink);
  const shadows = luminance(...ink) < 128;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const t = threshold(x, y);
      if (t < coloured) {
        pixels[i] = colour[i]!;
      } else if ((shadows ? 1 - grey[i]! : grey[i]!) * developed > t) {
        pixels[i] = inked;
      }
    }
  }
  context.putImageData(image, 0, 0);
}

const FRAME_BUDGET_MS = 5;
const jobs: (() => void)[] = [];

function inTurn(job: () => void) {
  if (jobs.push(job) === 1) requestAnimationFrame(work);
}

function work() {
  const start = performance.now();
  while (jobs.length && performance.now() - start < FRAME_BUDGET_MS) {
    jobs.shift()!();
  }
  if (jobs.length) requestAnimationFrame(work);
}

const onNear = new Map<Element, (near: boolean) => void>();
const onResize = new Map<Element, () => void>();
let nearObserver: IntersectionObserver | undefined;
let resizeObserver: ResizeObserver | undefined;

function watch(
  frame: Element,
  near: (near: boolean) => void,
  resize: () => void,
) {
  nearObserver ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => onNear.get(e.target)?.(e.isIntersecting)),
    { rootMargin: "200px" },
  );
  resizeObserver ??= new ResizeObserver((entries) =>
    entries.forEach((e) => onResize.get(e.target)?.()),
  );
  onNear.set(frame, near);
  onResize.set(frame, resize);
  nearObserver.observe(frame);
  resizeObserver.observe(frame);

  return () => {
    onNear.delete(frame);
    onResize.delete(frame);
    nearObserver?.unobserve(frame);
    resizeObserver?.unobserve(frame);
  };
}

export function printImage(
  canvas: HTMLCanvasElement,
  src: string,
  onError: () => void,
): ImagePrint {
  const frame = canvas.parentElement!;
  let image: HTMLImageElement | undefined;
  let plate: Plate | undefined;
  let ink: Rgb = [0, 0, 0];
  let near = false;
  let lit = false;
  let loading = false;
  let stopped = false;
  // Next hides pages instead of unmounting them: a print may still be there.
  let developed = canvas.style.width ? 1 : 0;
  let coloured = 0;
  let animation: number | undefined;
  let settle: ReturnType<typeof setTimeout> | undefined;

  function animate() {
    if (!plate || animation !== undefined) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      developed = 1;
      coloured = lit ? 1 : 0;
      stamp(canvas, plate, ink, developed, coloured);
      return;
    }

    let last = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - last);
      last = now;
      developed = Math.min(1, developed + elapsed / DEVELOP_MS);
      coloured = clamp(
        coloured + (lit ? elapsed / LIGHT_MS : -elapsed / FADE_MS),
      );
      if (plate) stamp(canvas, plate, ink, developed, coloured);
      animation =
        developed < 1 || coloured !== (lit ? 1 : 0)
          ? requestAnimationFrame(tick)
          : undefined;
    };
    animation = requestAnimationFrame(tick);
  }

  function fit() {
    if (!image || !near || stopped) return;
    const cell =
      Number.parseFloat(getComputedStyle(document.documentElement).fontSize) /
      16;
    const box = frame.getBoundingClientRect();
    const width = Math.ceil(box.width / cell);
    const height = Math.ceil(box.height / cell);
    if (!width || !height) return;

    canvas.style.width = `${width * cell}px`;
    canvas.style.height = `${height * cell}px`;
    canvas.style.background = "none";
    if (plate?.width === width && plate.height === height) return;

    canvas.width = width;
    canvas.height = height;
    ink = toRgb(getComputedStyle(canvas).getPropertyValue("--mark"));
    plate = makePlate(image, width, height);
    if (developed === 1) stamp(canvas, plate, ink, developed, coloured);
    animate();
  }

  async function load() {
    loading = true;
    const loaded = new Image();
    loaded.crossOrigin = "anonymous";
    loaded.src = src;
    try {
      await loaded.decode();
    } catch {
      if (!stopped) onError();
      return;
    }
    image = loaded;
    inTurn(fit);
  }

  const unwatch = watch(
    frame,
    (isNear) => {
      near = isNear;
      if (!near) return;
      if (loading) fit();
      else void load();
    },
    () => {
      clearTimeout(settle);
      if (plate) settle = setTimeout(() => inTurn(fit), 100);
    },
  );

  return {
    light(next) {
      lit = next;
      if (developed === 1 && !plate) coloured = lit ? 1 : 0;
      animate();
    },
    stop() {
      stopped = true;
      unwatch();
      clearTimeout(settle);
      if (animation !== undefined) cancelAnimationFrame(animation);
    },
  };
}
