// Ayudas para leer formularios en las acciones del servidor.

/** Texto de un campo, sin espacios de más y con un largo máximo. */
export function formText(formData: FormData, key: string, max = 200): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
