const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME ?? '';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET ?? '';

export const cloudinaryConfigurado = Boolean(CLOUD_NAME && UPLOAD_PRESET);

/**
 * Reescribe una URL de Cloudinary para entregarla en formato automático (WebP/AVIF),
 * calidad automática y ancho limitado (600px en tarjetas, 1200px en detalle/banner).
 */
export function optimizarUrlCloudinary(url: string, width = 600): string {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  const transform = `f_auto,q_auto,w_${width},c_limit`;
  if (url.includes(`/upload/${transform}/`)) {
    return url;
  }
  return url.replace('/upload/', `/upload/${transform}/`);
}

/**
 * Recorta/redimensiona la foto en el navegador antes de subirla para que
 * ninguna foto pesada del celular consuma cuota de Cloudinary.
 */
async function comprimirImagenNavegador(
  file: File,
  maxWidth = 1000,
  maxHeight = 1000,
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(maxWidth / bitmap.width, maxHeight / bitmap.height, 1);
  const width = Math.max(1, Math.round(bitmap.width * ratio));
  const height = Math.max(1, Math.round(bitmap.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('No se pudo procesar la imagen en el navegador.');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('No se pudo comprimir la imagen.'));
      },
      'image/jpeg',
      0.88,
    );
  });
}

/**
 * Sube un Blob ya recortado/comprimido directo a Cloudinary usando Upload Preset Unsigned.
 */
export async function subirBlobACloudinary(blob: Blob): Promise<string> {
  if (!cloudinaryConfigurado) {
    throw new Error(
      'Cloudinary no está configurado. Cargá VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET.',
    );
  }

  const form = new FormData();
  form.append('file', blob, 'imagen.jpg');
  form.append('upload_preset', UPLOAD_PRESET);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: form,
  });

  const data = await res.json();
  if (!res.ok || !data?.secure_url) {
    const msg = data?.error?.message ?? 'Error al subir la imagen a Cloudinary.';
    throw new Error(msg);
  }

  return data.secure_url as string;
}

/**
 * Sube una imagen comprimida directo a Cloudinary usando Upload Preset Unsigned.
 */
export async function subirACloudinary(
  file: File,
  maxWidth = 1000,
  maxHeight = 1000,
): Promise<string> {
  const blob = await comprimirImagenNavegador(file, maxWidth, maxHeight);
  return subirBlobACloudinary(blob);
}
