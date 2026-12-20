function downloadLink(href: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;
  link.click();
}

async function inlineRemoteImages(svgText: string): Promise<string> {
  const imageRefs = [...svgText.matchAll(/href="(https?:[^\"]+)"/g)].map((match) => match[1]);
  for (const imageUrl of imageRefs) {
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) continue;
      const blob = await response.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
      svgText = svgText.split(`href="${imageUrl}"`).join(`href="${dataUrl}"`);
    } catch {
      // Leave the original reference in place when a remote asset cannot be inlined.
    }
  }
  return svgText;
}

/** Download an agenda share image as PNG, with an SVG fallback for browsers that cannot rasterize it. */
export async function downloadAgendaShareImage(imageUrl: string, fileName: string): Promise<void> {
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error(`Image request failed (${response.status})`);
    const svgText = await inlineRemoteImages(await response.text());
    const objectUrl = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
    let pngUrl: string | null = null;
    try {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('Unable to rasterize agenda image'));
        image.src = objectUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth || 1080;
      canvas.height = image.naturalHeight || 1350;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas is unavailable');
      context.drawImage(image, 0, 0);
      const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!pngBlob) throw new Error('Unable to create PNG');
      pngUrl = URL.createObjectURL(pngBlob);
      downloadLink(pngUrl, fileName);
    } finally {
      URL.revokeObjectURL(objectUrl);
      if (pngUrl) setTimeout(() => URL.revokeObjectURL(pngUrl as string), 1000);
    }
  } catch (error) {
    console.warn('[schedule-share] PNG conversion failed; downloading SVG', error);
    downloadLink(imageUrl, fileName.replace(/\.png$/, '.svg'));
  }
}
