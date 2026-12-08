import { useState, type FormEvent } from "react";
import { ETAPAS, REDES, RED_LABEL, SERVICIOS } from "../lib/format";
import type { Etapa, Red, Servicio } from "../types";

export type NewPieceInput = {
  label: string;
  red: Red;
  servicio: Servicio;
  etapa: Etapa;
  fecha: string;
  caption: string;
  images: { image: string; imageName: string }[];
};

type DraftImage = { file: File; url: string };

function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("lectura"));
    reader.readAsDataURL(file);
  });
}

export function NewPieceForm({
  onCancel,
  onCreate,
}: {
  onCancel: () => void;
  onCreate: (input: NewPieceInput) => void;
}) {
  const [label, setLabel] = useState("");
  const [red, setRed] = useState<Red>("instagram");
  const [servicio, setServicio] = useState<Servicio>("Diseño arquitectónico");
  const [etapa, setEtapa] = useState<Etapa>("Frío");
  const [fecha, setFecha] = useState("2026-12-07");
  const [caption, setCaption] = useState("");
  const [images, setImages] = useState<DraftImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next: DraftImage[] = [];
    for (const file of list) {
      if (!file.type.startsWith("image/")) continue;
      next.push({ file, url: URL.createObjectURL(file) });
    }
    if (next.length === 0) {
      setError("Elige al menos un archivo de imagen.");
      return;
    }
    setImages((current) => [...current, ...next]);
    setError(null);
  }

  function removeImage(index: number) {
    setImages((current) => {
      const copy = [...current];
      const removed = copy.splice(index, 1)[0];
      if (removed) URL.revokeObjectURL(removed.url);
      return copy;
    });
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!label.trim()) {
      setError("Ponle un nombre a la pieza.");
      return;
    }
    if (!caption.trim()) {
      setError("Escribe el texto.");
      return;
    }
    if (!fecha) {
      setError("Elige la fecha.");
      return;
    }
    if (images.length === 0) {
      setError("Agrega al menos una imagen. Toda pieza se ve con foto.");
      return;
    }
    setBusy(true);
    try {
      const encoded = await Promise.all(
        images.map(async (item) => ({
          image: await readAsDataURL(item.file),
          imageName: item.file.name,
        })),
      );
      onCreate({ label: label.trim(), red, servicio, etapa, fecha, caption, images: encoded });
    } catch {
      setError("No se pudo leer una de las imágenes.");
      setBusy(false);
    }
  }

  return (
    <form className="editor form" onSubmit={onSubmit}>
      <div className="editor-title">
        <h2>Nueva publicación</h2>
        <p>Queda en este navegador, junto con la semana 1.</p>
      </div>

      <label className="field">
        <span>Nombre</span>
        <input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Ej. IG 5. El lote" />
      </label>

      <div className="meta-grid">
        <label className="field">
          <span>Red</span>
          <select value={red} onChange={(event) => setRed(event.target.value as Red)}>
            {REDES.map((item) => (
              <option key={item} value={item}>
                {RED_LABEL[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Servicio</span>
          <select value={servicio} onChange={(event) => setServicio(event.target.value as Servicio)}>
            {SERVICIOS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Etapa</span>
          <select value={etapa} onChange={(event) => setEtapa(event.target.value as Etapa)}>
            {ETAPAS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Fecha</span>
          <input type="date" value={fecha} onChange={(event) => setFecha(event.target.value)} />
        </label>
      </div>

      <label className="field">
        <span>Texto</span>
        <textarea
          className="caption-input"
          rows={8}
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          placeholder="El texto tal como se va a pegar, con hashtags si van."
        />
      </label>

      <div className="image-tools">
        <label className="file">
          Agregar imágenes
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
        <p className="filename">El orden de las imágenes es el orden de las láminas.</p>
        {images.length > 0 ? (
          <ul className="draft-images">
            {images.map((item, index) => (
              <li key={item.url}>
                <img src={item.url} alt="" />
                <span>{item.file.name}</span>
                <button type="button" onClick={() => removeImage(index)}>
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {error ? <p className="hint bad">{error}</p> : null}

      <div className="form-actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? "Guardando…" : "Agregar pieza"}
        </button>
        <button type="button" className="ghost" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
