const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function clearImageCache(): void {
  imageCache.clear();
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  if (!src.startsWith('data:') && !src.startsWith('blob:')) {
    const cached = imageCache.get(src);
    if (cached) return cached;
  }

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      imageCache.delete(src);
      reject(err);
    };
    img.src = src;
  });

  if (!src.startsWith('data:') && !src.startsWith('blob:')) {
    imageCache.set(src, promise);
  }

  return promise;
}

export function fillMultilineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): void {
  if (!text) return;

  const paragraphs = text.split('\n');
  let cursorY = y;

  for (const paragraph of paragraphs) {
    if (paragraph.length === 0) {
      cursorY += lineHeight;
      continue;
    }

    const words = paragraph.split(' ');
    let line = words[0] ?? '';

    for (let i = 1; i < words.length; i++) {
      const candidate = `${line} ${words[i]}`;
      if (ctx.measureText(candidate).width > maxWidth) {
        ctx.fillText(line, x, cursorY);
        line = words[i];
        cursorY += lineHeight;
      } else {
        line = candidate;
      }
    }

    ctx.fillText(line, x, cursorY);
    cursorY += lineHeight;
  }
}

export function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename.endsWith('.png') ? filename : `${filename}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
