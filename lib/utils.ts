import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function formatDate(iso: string | null | undefined) { return iso ? dateFmt.format(new Date(iso)) : "—"; }
export function formatDateTime(iso: string | null | undefined) { return iso ? dateTimeFmt.format(new Date(iso)) : "—"; }
export function daysSince(iso: string) { return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000); }
export function newId() { return crypto.randomUUID(); }

/** Token aleatório, não sequencial: 32 bytes do CSPRNG em base64url (43 caracteres). */
export function generateToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

export function whatsappUrl(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const full = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}
