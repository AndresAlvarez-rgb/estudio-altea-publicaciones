import { SEED_POSTS } from "../data/posts";
import type { Aspecto, Estado, Etapa, Piece, Red, Servicio, Slide } from "../types";
import { asset } from "./asset";
import { aspectoDe } from "./format";

const KEY = "altea.publicaciones.v1";

const REDS = new Set<Red>(["instagram", "historias", "facebook", "linkedin"]);
const ESTADOS = new Set<Estado>(["borrador", "aprobado", "cambios"]);
const SERVICIOS = new Set<Servicio>([
  "Diseño arquitectónico",
  "Diseño de interiores",
  "Construcción",
]);
const ETAPAS = new Set<Etapa>(["Frío", "Tibio", "Caliente"]);
const ASPECTOS = new Set<Aspecto>(["4:5", "9:16", "1.91:1"]);

export function cloneSeed(): Piece[] {
  return structuredClone(SEED_POSTS);
}

export function normalizePiece(raw: unknown): Piece | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  if (typeof value.id !== "string" || !value.id) return null;
  if (typeof value.red !== "string" || !REDS.has(value.red as Red)) return null;
  if (typeof value.label !== "string" || typeof value.caption !== "string") return null;
  if (!Array.isArray(value.slides) || value.slides.length === 0) return null;

  const slides: Slide[] = [];
  for (const item of value.slides) {
    if (!item || typeof item !== "object") return null;
    const slide = item as Record<string, unknown>;
    if (typeof slide.image !== "string" || slide.image.length === 0) return null;
    if (typeof slide.text !== "string") return null;
    const imageName =
      typeof slide.imageName === "string" && slide.imageName
        ? slide.imageName
        : slide.image.startsWith("data:")
          ? "imagen-local.jpg"
          : slide.image.split("/").pop() || "imagen.jpg";
    const next: Slide = { text: slide.text, image: asset(slide.image), imageName };
    if (slide.compuesta === true) next.compuesta = true;
    if (slide.enImagen === false) next.enImagen = false;
    slides.push(next);
  }

  const red = value.red as Red;
  const fecha =
    typeof value.fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.fecha)
      ? value.fecha
      : "2026-12-07";

  return {
    id: value.id,
    red,
    label: value.label,
    formato: typeof value.formato === "string" ? value.formato : "Publicación",
    pilar: typeof value.pilar === "string" ? value.pilar : "",
    gancho: typeof value.gancho === "string" ? value.gancho : "",
    cta: typeof value.cta === "string" ? value.cta : "",
    caption: value.caption,
    slidesTitulo: typeof value.slidesTitulo === "string" ? value.slidesTitulo : "Láminas",
    slides,
    visual: typeof value.visual === "string" ? value.visual : "",
    aida: typeof value.aida === "string" ? value.aida : "",
    fecha,
    servicio: SERVICIOS.has(value.servicio as Servicio)
      ? (value.servicio as Servicio)
      : "Diseño arquitectónico",
    etapa: ETAPAS.has(value.etapa as Etapa) ? (value.etapa as Etapa) : "Frío",
    aspecto: ASPECTOS.has(value.aspecto as Aspecto) ? (value.aspecto as Aspecto) : aspectoDe(red),
    estado: ESTADOS.has(value.estado as Estado) ? (value.estado as Estado) : "borrador",
    comentario: typeof value.comentario === "string" ? value.comentario : "",
  };
}

export type Store = {
  pieces: Piece[];
  selectedId: string;
};

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { pieces: cloneSeed(), selectedId: "ig1" };
    const data = JSON.parse(raw) as { pieces?: unknown; selectedId?: unknown };
    if (!Array.isArray(data.pieces)) return { pieces: cloneSeed(), selectedId: "ig1" };
    const pieces = data.pieces.map(normalizePiece).filter((piece): piece is Piece => piece !== null);
    if (pieces.length === 0) return { pieces: cloneSeed(), selectedId: "ig1" };
    const selectedId =
      typeof data.selectedId === "string" && pieces.some((piece) => piece.id === data.selectedId)
        ? data.selectedId
        : pieces[0].id;
    return { pieces, selectedId };
  } catch {
    return { pieces: cloneSeed(), selectedId: "ig1" };
  }
}

export function saveStore(pieces: Piece[], selectedId: string): string | null {
  try {
    localStorage.setItem(KEY, JSON.stringify({ pieces, selectedId }));
    return null;
  } catch {
    return "No se pudo guardar en este navegador. Exporta el JSON para no perder los cambios.";
  }
}

export function piecesFromImport(raw: unknown): Piece[] | null {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object" && Array.isArray((raw as { pieces?: unknown }).pieces)
      ? (raw as { pieces: unknown[] }).pieces
      : null;
  if (!list || list.length === 0) return null;
  const pieces = list.map(normalizePiece);
  if (pieces.some((piece) => piece === null)) return null;
  return pieces as Piece[];
}
