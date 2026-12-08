import type { Piece } from "../types";
import { RED_LABEL } from "./format";

function csvField(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function toJSON(pieces: Piece[]): string {
  return JSON.stringify({ kind: "altea-publicaciones", version: 1, pieces }, null, 2);
}

export function toCSV(pieces: Piece[]): { csv: string; count: number } {
  const approved = pieces.filter((piece) => piece.estado === "aprobado");
  const rows = [
    ["red", "fecha", "texto", "imagenes"],
    ...approved.map((piece) => [
      RED_LABEL[piece.red],
      piece.fecha,
      piece.caption,
      piece.slides.map((slide) => slide.imageName).join(" | "),
    ]),
  ];
  const body = rows.map((row) => row.map(csvField).join(";")).join("\r\n");
  return { csv: `\uFEFF${body}\r\n`, count: approved.length };
}

export function download(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
