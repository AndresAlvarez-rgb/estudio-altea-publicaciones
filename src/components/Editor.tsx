import { useState } from "react";
import {
  ESTADOS,
  ESTADO_LABEL,
  ETAPAS,
  RED_LABEL,
  SERVICIOS,
  captionLimit,
  countHashtags,
  findPlaceholders,
  formatDay,
  formatInt,
} from "../lib/format";
import { asset } from "../lib/asset";
import type { Estado, Etapa, Piece, Servicio } from "../types";

function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("lectura"));
    reader.readAsDataURL(file);
  });
}

export function Editor({
  piece,
  slideIndex,
  onSlide,
  onChange,
  onReplaceImage,
  onRemove,
}: {
  piece: Piece;
  slideIndex: number;
  onSlide: (index: number) => void;
  onChange: (partial: Partial<Piece>) => void;
  onReplaceImage: (index: number, image: string, imageName: string) => void;
  onRemove: (id: string) => void;
}) {
  const [fileError, setFileError] = useState<string | null>(null);
  const index = Math.min(Math.max(slideIndex, 0), piece.slides.length - 1);
  const slide = piece.slides[index];
  const limit = captionLimit(piece.red);
  const tags = countHashtags(piece.caption);
  const over = piece.caption.length > limit.max;
  const warn = limit.warnAt !== null && piece.caption.length > limit.warnAt && !over;
  const tagsOver = limit.hashtagMax !== null && tags > limit.hashtagMax;
  const missing = findPlaceholders(
    [piece.caption, ...piece.slides.map((item) => item.text)].join("\n"),
  );

  function setEstado(estado: Estado) {
    if (estado === "aprobado") {
      const problems: string[] = [];
      if (!piece.caption.trim()) problems.push("El texto está vacío.");
      if (over) problems.push(`Pasa el límite de ${formatInt(limit.max)} caracteres.`);
      if (tagsOver) problems.push(`Tiene ${tags} hashtags y el máximo es ${limit.hashtagMax}.`);
      if (missing.length) problems.push(`Falta completar ${missing.join(", ")}.`);
      if (problems.length) {
        const ok = window.confirm(`${problems.join(" ")} ¿La marcas como aprobada igual?`);
        if (!ok) return;
      }
    }
    onChange({ estado });
  }

  async function onFile(file: File | undefined) {
    setFileError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFileError("Elige un archivo de imagen.");
      return;
    }
    try {
      const image = await readAsDataURL(file);
      onReplaceImage(index, image, file.name);
    } catch {
      setFileError("No se pudo leer esa imagen.");
    }
  }

  return (
    <section className="editor" aria-label="Editar pieza">
      <div className="editor-title">
        <h2>{piece.label}</h2>
        <p>
          {formatDay(piece.fecha)} · {piece.formato}
        </p>
      </div>

      <fieldset className="seg">
        <legend>Estado</legend>
        <div role="radiogroup" aria-label="Estado">
          {ESTADOS.map((estado) => (
            <button
              key={estado}
              type="button"
              role="radio"
              aria-checked={piece.estado === estado}
              className={piece.estado === estado ? `on ${estado}` : undefined}
              onClick={() => setEstado(estado)}
            >
              {ESTADO_LABEL[estado]}
            </button>
          ))}
        </div>
      </fieldset>

      <label className={piece.estado === "cambios" ? "field hot" : "field"}>
        <span>Cambios pedidos</span>
        <textarea
          rows={3}
          value={piece.comentario}
          placeholder="Qué hay que ajustar antes de aprobar"
          onChange={(event) => onChange({ comentario: event.target.value })}
        />
      </label>

      {piece.estado === "aprobado" ? (
        <button type="button" className="odoo" disabled title="La publicación en Odoo llega en una siguiente versión.">
          Enviar a Odoo (próximamente)
        </button>
      ) : null}

      <label className="field">
        <span>Texto para pegar</span>
        <textarea
          className="caption-input"
          rows={12}
          value={piece.caption}
          onChange={(event) => onChange({ caption: event.target.value })}
        />
      </label>

      <div className="meter" aria-live="polite">
        <span className={over ? "bad" : warn ? "warn" : undefined}>
          {formatInt(piece.caption.length)} / {formatInt(limit.max)}
        </span>
        <span className={tagsOver ? "bad" : undefined}>
          {tags} {tags === 1 ? "hashtag" : "hashtags"}
          {limit.hashtagMax ? ` · máximo ${limit.hashtagMax}` : ""}
        </span>
      </div>
      {over ? (
        <p className="hint bad">Pasa el límite de {RED_LABEL[piece.red]} ({formatInt(limit.max)} caracteres).</p>
      ) : null}
      {warn ? (
        <p className="hint warn">
          El texto entra en Facebook, pero la vista previa suele cortarse cerca de los 500 caracteres.
        </p>
      ) : null}
      {tagsOver ? (
        <p className="hint bad">Instagram permite hasta 30 hashtags. Hay {tags}.</p>
      ) : null}
      {missing.length > 0 ? <p className="hint gap">Por completar: {missing.join(", ")}</p> : null}

      <div className="image-tools">
        <p className="filename">
          {piece.slides.length > 1 ? `Lámina ${index + 1} · ` : ""}
          {slide.imageName}
        </p>
        <label className="file">
          {piece.slides.length > 1 ? "Cambiar imagen de esta lámina" : "Cambiar imagen"}
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              void onFile(file);
            }}
          />
        </label>
        {fileError ? <p className="hint bad">{fileError}</p> : null}
      </div>

      {piece.slides.length > 1 ? (
        <div>
          <p className="kicker">{piece.slidesTitulo}</p>
          <ol className="slide-list">
            {piece.slides.map((item, itemIndex) => (
              <li key={`${piece.id}-slide-${itemIndex}`}>
                <button
                  type="button"
                  className={itemIndex === index ? "on" : undefined}
                  onClick={() => onSlide(itemIndex)}
                >
                  <img src={asset(item.image)} alt="" />
                  <span>{item.text || item.imageName}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="meta-grid">
        <label className="field">
          <span>Fecha</span>
          <input
            type="date"
            value={piece.fecha}
            onChange={(event) => onChange({ fecha: event.target.value })}
          />
        </label>
        <label className="field">
          <span>Servicio</span>
          <select
            value={piece.servicio}
            onChange={(event) => onChange({ servicio: event.target.value as Servicio })}
          >
            {SERVICIOS.map((servicio) => (
              <option key={servicio} value={servicio}>
                {servicio}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Etapa</span>
          <select
            value={piece.etapa}
            onChange={(event) => onChange({ etapa: event.target.value as Etapa })}
          >
            {ETAPAS.map((etapa) => (
              <option key={etapa} value={etapa}>
                {etapa}
              </option>
            ))}
          </select>
        </label>
      </div>

      {piece.aida || piece.visual || piece.gancho ? (
        <details className="notes">
          <summary>Notas internas</summary>
          <dl>
            {piece.pilar ? (
              <>
                <dt>Pilar</dt>
                <dd>{piece.pilar}</dd>
              </>
            ) : null}
            {piece.gancho ? (
              <>
                <dt>Gancho</dt>
                <dd>{piece.gancho}</dd>
              </>
            ) : null}
            {piece.cta ? (
              <>
                <dt>Siguiente paso</dt>
                <dd>{piece.cta}</dd>
              </>
            ) : null}
            {piece.visual ? (
              <>
                <dt>Visual</dt>
                <dd>{piece.visual}</dd>
              </>
            ) : null}
            {piece.aida ? (
              <>
                <dt>AIDA</dt>
                <dd>{piece.aida}</dd>
              </>
            ) : null}
          </dl>
        </details>
      ) : null}

      {piece.id.startsWith("nueva-") ? (
        <button type="button" className="text-danger" onClick={() => onRemove(piece.id)}>
          Quitar esta pieza
        </button>
      ) : null}
    </section>
  );
}
