export type Red = "instagram" | "historias" | "facebook" | "linkedin";

export type Estado = "borrador" | "aprobado" | "cambios";

export type Servicio = "Diseño arquitectónico" | "Diseño de interiores" | "Construcción";

export type Etapa = "Frío" | "Tibio" | "Caliente";

export type Aspecto = "4:5" | "9:16" | "1.91:1";

export type Slide = {
  text: string;
  image: string;
  imageName: string;
  /** La imagen ya trae el texto compuesto, así que no se repite encima. */
  compuesta?: boolean;
  /** false cuando el texto de la lámina es una nota de producción, no un titular. */
  enImagen?: boolean;
};

export type Piece = {
  id: string;
  red: Red;
  label: string;
  formato: string;
  pilar: string;
  gancho: string;
  cta: string;
  caption: string;
  slidesTitulo: string;
  slides: Slide[];
  visual: string;
  aida: string;
  fecha: string;
  servicio: Servicio;
  etapa: Etapa;
  aspecto: Aspecto;
  estado: Estado;
  comentario: string;
};
