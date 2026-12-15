// Achica la foto en el navegador antes de subirla (lado mayor 1600 px, JPEG),
// así una foto del celular de 6 MB llega con unos 300 KB. Si algo falla,
// devuelve el archivo original y el servidor decide.

const MAX_SIDE = 1600;

async function resizePhoto(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || typeof createImageBitmap !== 'function') return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

/** Achica todas las fotos del campo "photos" (subida de varias a la vez). */
export async function withResizedPhotos(formData: FormData): Promise<FormData> {
  const files = formData.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0);
  formData.delete('photos');
  for (const file of files) formData.append('photos', await resizePhoto(file));
  return formData;
}

/** Para usar como action de un form con useActionState: achica "photo" y despacha. */
export async function withResizedPhoto(formData: FormData): Promise<FormData> {
  const file = formData.get('photo');
  if (file instanceof File && file.size > 0) formData.set('photo', await resizePhoto(file));
  return formData;
}
