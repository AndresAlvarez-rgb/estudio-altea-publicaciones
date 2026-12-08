import { useEffect, useMemo, useRef, useState } from "react";
import { Editor } from "./components/Editor";
import { NewPieceForm, type NewPieceInput } from "./components/NewPieceForm";
import { PieceList } from "./components/PieceList";
import { PreviewCard } from "./components/PreviewCard";
import { download, toCSV, toJSON } from "./lib/export";
import {
  ESTADOS,
  ESTADO_LABEL,
  REDES,
  RED_LABEL,
  aspectoDe,
  groupPieces,
} from "./lib/format";
import { cloneSeed, loadStore, piecesFromImport, saveStore } from "./lib/storage";
import type { Estado, Piece, Red } from "./types";

export function App() {
  const initial = useRef(loadStore());
  const [pieces, setPieces] = useState<Piece[]>(initial.current.pieces);
  const [selectedId, setSelectedId] = useState(initial.current.selectedId);
  const [slideIndex, setSlideIndex] = useState(0);
  const [redFilter, setRedFilter] = useState<Red | "todas">("todas");
  const [estadoFilter, setEstadoFilter] = useState<Estado | "todos">("todos");
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const visible = useMemo(
    () =>
      pieces.filter(
        (piece) =>
          (redFilter === "todas" || piece.red === redFilter) &&
          (estadoFilter === "todos" || piece.estado === estadoFilter),
      ),
    [pieces, redFilter, estadoFilter],
  );
  const groups = useMemo(() => groupPieces(visible), [visible]);
  const selected = pieces.find((piece) => piece.id === selectedId) ?? null;

  useEffect(() => {
    setSaveError(saveStore(pieces, selectedId));
  }, [pieces, selectedId]);

  useEffect(() => {
    setSlideIndex(0);
  }, [selectedId]);

  useEffect(() => {
    if (visible.length === 0) return;
    if (!visible.some((piece) => piece.id === selectedId)) setSelectedId(visible[0].id);
  }, [visible, selectedId]);

  function patch(id: string, partial: Partial<Piece>) {
    setPieces((current) => current.map((piece) => (piece.id === id ? { ...piece, ...partial } : piece)));
  }

  function replaceImage(id: string, index: number, image: string, imageName: string) {
    setPieces((current) =>
      current.map((piece) => {
        if (piece.id !== id) return piece;
        const slides = piece.slides.map((slide, slideIndex) =>
          slideIndex === index ? { ...slide, image, imageName, compuesta: false } : slide,
        );
        return { ...piece, slides };
      }),
    );
  }

  function addPiece(input: NewPieceInput) {
    const count = input.images.length;
    const formato =
      input.red === "historias"
        ? `Historia, ${count} ${count === 1 ? "pantalla" : "pantallas"}`
        : input.red === "linkedin"
          ? "Texto con una imagen"
          : count > 1
            ? "Carrusel"
            : "Imagen";
    const piece: Piece = {
      id: `nueva-${Date.now()}`,
      red: input.red,
      label: input.label,
      formato,
      pilar: "",
      gancho: "",
      cta: "",
      caption: input.caption,
      slidesTitulo: input.red === "historias" ? "Pantallas" : "Láminas",
      slides: input.images.map((item) => ({
        text: "",
        image: item.image,
        imageName: item.imageName,
      })),
      visual: "",
      aida: "",
      fecha: input.fecha,
      servicio: input.servicio,
      etapa: input.etapa,
      aspecto: aspectoDe(input.red),
      estado: "borrador",
      comentario: "",
    };
    setPieces((current) => [...current, piece]);
    setSelectedId(piece.id);
    setRedFilter("todas");
    setEstadoFilter("todos");
    setCreating(false);
    setNotice("Pieza agregada. Quedó guardada en este navegador.");
  }

  function removePiece(id: string) {
    const piece = pieces.find((item) => item.id === id);
    if (!piece) return;
    if (!window.confirm(`¿Quitas «${piece.label}»?`)) return;
    setPieces((current) => current.filter((item) => item.id !== id));
    setNotice("Se quitó la pieza.");
  }

  function reset() {
    if (!window.confirm("Se borran los cambios de este navegador y vuelve la semana 1 original. ¿Seguro?")) {
      return;
    }
    setPieces(cloneSeed());
    setSelectedId("ig1");
    setCreating(false);
    setRedFilter("todas");
    setEstadoFilter("todos");
    setNotice("Volvió la semana 1 original.");
  }

  function exportJSON() {
    download("altea-publicaciones.json", toJSON(pieces), "application/json");
    setNotice("Se descargó el JSON con todas las piezas.");
  }

  function exportCSV() {
    const { csv, count } = toCSV(pieces);
    download("altea-aprobadas.csv", csv, "text/csv;charset=utf-8");
    setNotice(
      count === 0
        ? "No hay piezas aprobadas. El CSV solo trae el encabezado."
        : `Se descargó el CSV con ${count} ${count === 1 ? "pieza aprobada" : "piezas aprobadas"}.`,
    );
  }

  function onImport(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = piecesFromImport(JSON.parse(String(reader.result)));
        if (!imported) throw new Error("formato");
        setPieces(imported);
        setSelectedId(imported[0].id);
        setCreating(false);
        setNotice(`Se importaron ${imported.length} piezas.`);
      } catch {
        window.alert("Ese archivo no es un JSON de publicaciones de Altea.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="app">
      <header className="top">
        <p className="eyebrow">Estudio Altea</p>
        <div className="title-row">
          <h1>Revisión de publicaciones</h1>
          <p className="lede">Semana del 7 al 11 de diciembre de 2026 · Bogotá</p>
        </div>
        <p className="banner">
          Revisa, corrige y marca Aprobada o Cambios. Desde aquí no se publica nada.
        </p>
        <div className="toolbar">
          <div className="filters">
            <div role="group" aria-label="Filtrar por red">
              <button type="button" className={redFilter === "todas" ? "chip on" : "chip"} onClick={() => setRedFilter("todas")}>
                Todas
              </button>
              {REDES.map((red) => (
                <button
                  key={red}
                  type="button"
                  className={redFilter === red ? "chip on" : "chip"}
                  onClick={() => setRedFilter(red)}
                >
                  {RED_LABEL[red]}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Filtrar por estado">
              <button
                type="button"
                className={estadoFilter === "todos" ? "chip on" : "chip"}
                onClick={() => setEstadoFilter("todos")}
              >
                Todos
              </button>
              {ESTADOS.map((estado) => (
                <button
                  key={estado}
                  type="button"
                  className={estadoFilter === estado ? "chip on" : "chip"}
                  onClick={() => setEstadoFilter(estado)}
                >
                  {ESTADO_LABEL[estado]}
                </button>
              ))}
            </div>
          </div>
          <div className="actions">
            <button type="button" className="primary" onClick={() => setCreating((value) => !value)}>
              {creating ? "Cerrar" : "Nueva publicación"}
            </button>
            <button type="button" className="ghost" onClick={exportJSON}>
              Exportar JSON
            </button>
            <button type="button" className="ghost" onClick={exportCSV}>
              Exportar CSV
            </button>
            <button type="button" className="ghost" onClick={() => importRef.current?.click()}>
              Importar JSON
            </button>
            <button type="button" className="ghost quiet" onClick={reset}>
              Restablecer
            </button>
            <input
              ref={importRef}
              className="sr"
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                onImport(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </div>
        </div>
        <p className="status" role="status">
          {saveError ?? notice ?? "Los cambios quedan en este navegador."}
        </p>
      </header>

      <div className="mobile-picker">
        <label>
          <span className="sr">Elegir pieza</span>
          <select
            data-testid="piece-select"
            value={visible.some((piece) => piece.id === selectedId) ? selectedId : ""}
            onChange={(event) => {
              setCreating(false);
              setSelectedId(event.target.value);
            }}
          >
            {visible.length === 0 ? <option value="">No hay piezas con ese filtro</option> : null}
            {groups.map((group) => (
              <optgroup key={group.fecha} label={group.label}>
                {group.pieces.map((piece) => (
                  <option key={piece.id} value={piece.id}>
                    {piece.label} · {RED_LABEL[piece.red]} · {ESTADO_LABEL[piece.estado]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>

      <main className="workspace">
        <aside className="list-pane">
          <PieceList
            groups={groups}
            selectedId={selectedId}
            total={pieces.length}
            shown={visible.length}
            onSelect={(id) => {
              setCreating(false);
              setSelectedId(id);
            }}
          />
        </aside>
        <section className="preview-pane">
          {creating ? (
            <NewPieceForm onCancel={() => setCreating(false)} onCreate={addPiece} />
          ) : selected && visible.some((piece) => piece.id === selected.id) ? (
            <div className="stage">
              <PreviewCard piece={selected} slideIndex={slideIndex} onSlide={setSlideIndex} />
              <Editor
                piece={selected}
                slideIndex={slideIndex}
                onSlide={setSlideIndex}
                onChange={(partial) => patch(selected.id, partial)}
                onReplaceImage={(index, image, imageName) => replaceImage(selected.id, index, image, imageName)}
                onRemove={removePiece}
              />
            </div>
          ) : (
            <p className="empty">No hay piezas con ese filtro.</p>
          )}
        </section>
      </main>
    </div>
  );
}
