import 'server-only';
import { supabaseAdmin } from './supabase';

// Fotos de producto en Supabase Storage, en un bucket público. Si el bucket
// no existe, se crea solo la primera vez que se sube una foto.

const BUCKET = 'productos';
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

let bucketReady = false;

async function ensureBucket() {
  if (bucketReady) return;
  const storage = supabaseAdmin().storage;
  const { error } = await storage.getBucket(BUCKET);
  if (error) {
    const { error: createError } = await storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: MAX_PHOTO_BYTES,
      allowedMimeTypes: Object.keys(TYPES),
    });
    if (createError && !/already exists/i.test(createError.message))
      throw new Error(`No se pudo crear el lugar para las fotos: ${createError.message}`);
  }
  bucketReady = true;
}

/** Devuelve un mensaje si la foto no sirve, o null si está bien. */
export function checkPhoto(file: File): string | null {
  if (!TYPES[file.type]) return 'La foto tiene que ser JPG, PNG o WebP.';
  if (file.size > MAX_PHOTO_BYTES) return 'La foto pesa más de 8 MB.';
  return null;
}

/** Sube la foto y devuelve su URL pública. */
export async function uploadPhoto(folder: string, name: string, file: File): Promise<string> {
  await ensureBucket();
  const path = `${folder}/${name}-${Date.now()}.${TYPES[file.type]}`;
  const storage = supabaseAdmin().storage.from(BUCKET);
  const { error } = await storage.upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false });
  if (error) throw new Error(`No se pudo subir la foto: ${error.message}`);
  return storage.getPublicUrl(path).data.publicUrl;
}

/** Borra una foto subida desde el admin. Las de public/img no se tocan. */
export async function deletePhoto(url: string): Promise<void> {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  if (i === -1) return;
  await supabaseAdmin().storage.from(BUCKET).remove([decodeURIComponent(url.slice(i + marker.length))]);
}
