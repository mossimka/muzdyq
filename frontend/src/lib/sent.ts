/**
 * Photos this device has uploaded, kept only in this browser's localStorage.
 *
 * Each entry keeps the random client UUID the photo was uploaded with. The
 * server never publishes that UUID, so it works as a private deletion key:
 * whoever holds it can delete the photo, without any account. Clearing site
 * data forgets the keys; the contributor can then still ask for removal via
 * the contact address on the Ethics & privacy page.
 */

export const SENT_EVENT = 'muzdyq:sent-changed'
const SENT_KEY = 'muzdyq-sent'
const MAX_ENTRIES = 200

export interface SentPhoto {
  photoId: string
  deletionKey: string
  pointSlug: string
  pointName: string
  takenAt: string
  uploadedAt: string
  thumbUrl: string
  url: string
}

function notify(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(SENT_EVENT))
}

export function listSent(): SentPhoto[] {
  try {
    const raw = localStorage.getItem(SENT_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as SentPhoto[]) : []
  } catch {
    return []
  }
}

function writeSent(items: SentPhoto[]): void {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify(items.slice(0, MAX_ENTRIES)))
  } catch {
    // Storage may be unavailable; the photo is still published and can be
    // removed through the contact address.
  }
  notify()
}

export function rememberSent(entry: SentPhoto): void {
  const rest = listSent().filter((item) => item.photoId !== entry.photoId)
  writeSent([entry, ...rest])
}

export function forgetSent(photoId: string): void {
  writeSent(listSent().filter((item) => item.photoId !== photoId))
}
