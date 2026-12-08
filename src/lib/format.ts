import type { Aspecto, Estado, Etapa, Piece, Red, Servicio } from "../types";

export const REDES: Red[] = ["instagram", "historias", "facebook", "linkedin"];

export const ESTADOS: Estado[] = ["borrador", "aprobado", "cambios"];

export const SERVICIOS: Servicio[] = [
  "Diseño arquitectónico",
  "Diseño de interiores",
  "Construcción",
];

export const ETAPAS: Etapa[] = ["Frío", "Tibio", "Caliente"];

export const RED_LABEL: Record<Red, string> = {
  instagram: "Instagram",
  historias: "Historias",
  facebook: "Facebook",
  linkedin: "LinkedIn",
};

export const ESTADO_LABEL: Record<Estado, string> = {
  borrador: "Borrador",
  aprobado: "Aprobado",
  cambios: "Cambios",
};

const RED_ORDER: Record<Red, number> = {
  instagram: 0,
  historias: 1,
  facebook: 2,
  linkedin: 3,
};

const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const numberFormat = new Intl.NumberFormat("es-CO");

export function formatInt(value: number): string {
  return numberFormat.format(value);
}

export function formatDay(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);
  const weekday = WEEKDAYS[date.getDay()] ?? "";
  const name = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${name} ${date.getDate()} de ${MONTHS[date.getMonth()] ?? ""}`;
}

export function aspectRatio(aspecto: Aspecto): string {
  if (aspecto === "4:5") return "4 / 5";
  if (aspecto === "9:16") return "9 / 16";
  return "1.91 / 1";
}

export function aspectoDe(red: Red): Aspecto {
  if (red === "historias") return "9:16";
  if (red === "linkedin") return "1.91:1";
  return "4:5";
}

export type CaptionLimit = {
  max: number;
  warnAt: number | null;
  hashtagMax: number | null;
};

export function captionLimit(red: Red): CaptionLimit {
  if (red === "instagram" || red === "historias") {
    return { max: 2200, warnAt: null, hashtagMax: 30 };
  }
  if (red === "linkedin") return { max: 3000, warnAt: null, hashtagMax: null };
  return { max: 63206, warnAt: 500, hashtagMax: null };
}

export function countHashtags(text: string): number {
  return text.match(/#[\p{L}\p{N}_]+/gu)?.length ?? 0;
}

export function findPlaceholders(text: string): string[] {
  return [...new Set(text.match(/\[[^\]]+\]/g) ?? [])];
}

export function truncate(text: string, limit = 180): { text: string; truncated: boolean } {
  if (text.length <= limit) return { text, truncated: false };
  let cut = text.slice(0, limit);
  const newline = cut.lastIndexOf("\n");
  const space = cut.lastIndexOf(" ");
  const breakAt = Math.max(newline, space);
  if (breakAt > 80) cut = cut.slice(0, breakAt);
  return { text: `${cut.replace(/\s+$/u, "")}…`, truncated: true };
}

export type DayGroup = {
  fecha: string;
  label: string;
  pieces: Piece[];
};

export function groupPieces(pieces: Piece[]): DayGroup[] {
  const sorted = [...pieces].sort((a, b) => {
    if (a.fecha !== b.fecha) return a.fecha < b.fecha ? -1 : 1;
    const byNetwork = RED_ORDER[a.red] - RED_ORDER[b.red];
    if (byNetwork !== 0) return byNetwork;
    return a.label.localeCompare(b.label, "es");
  });
  const groups: DayGroup[] = [];
  for (const piece of sorted) {
    const last = groups[groups.length - 1];
    if (!last || last.fecha !== piece.fecha) {
      groups.push({ fecha: piece.fecha, label: formatDay(piece.fecha), pieces: [piece] });
    } else {
      last.pieces.push(piece);
    }
  }
  return groups;
}
