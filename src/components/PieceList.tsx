import { asset } from "../lib/asset";
import { ESTADO_LABEL, RED_LABEL, type DayGroup } from "../lib/format";

export function PieceList({
  groups,
  selectedId,
  total,
  shown,
  onSelect,
}: {
  groups: DayGroup[];
  selectedId: string;
  total: number;
  shown: number;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="list">
      <div className="list-head">
        <h2>Semana 1</h2>
        <p>{shown === total ? `${total} piezas` : `${shown} de ${total}`}</p>
      </div>
      {groups.length === 0 ? <p className="empty">No hay piezas con ese filtro.</p> : null}
      {groups.map((group) => (
        <section key={group.fecha}>
          <h3 className="day">{group.label}</h3>
          {group.pieces.map((piece) => (
            <button
              key={piece.id}
              type="button"
              className={piece.id === selectedId ? "piece on" : "piece"}
              aria-current={piece.id === selectedId ? "true" : undefined}
              data-piece-id={piece.id}
              onClick={() => onSelect(piece.id)}
            >
              <img className="thumb" src={piece.slides[0] ? asset(piece.slides[0].image) : undefined} alt="" />
              <span>
                <span className="piece-label">{piece.label}</span>
                <span className="piece-meta">
                  <span>{RED_LABEL[piece.red]}</span>
                  <span className={`pill ${piece.estado}`}>{ESTADO_LABEL[piece.estado]}</span>
                </span>
              </span>
            </button>
          ))}
        </section>
      ))}
    </div>
  );
}
