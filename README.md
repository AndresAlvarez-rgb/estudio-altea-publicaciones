# Estudio Altea · Revisión de publicaciones

Sitio estático para que Andres Alvarez revise, corrija y apruebe las piezas de Instagram, Historias, Facebook y LinkedIn de la semana del 7 al 11 de diciembre de 2026 antes de publicarlas en Odoo.

Nada se publica desde aquí. Los cambios quedan en el navegador.

Dirección en vivo: https://andresalvarez-rgb.github.io/estudio-altea-publicaciones/

## Cómo actualizar

Cada vez que se sube un cambio a la rama `main`, GitHub Actions vuelve a construir la app y la publica en GitHub Pages, en uno o dos minutos.

## Uso local

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

El resultado queda en `dist/`.

Las fotos y tipografías de la primera carga están en `assets-b64/` (texto) y se decodifican a `public/` al construir. Para agregar o cambiar una imagen después, basta con dejar el archivo en `public/final/` o `public/fotos/` y subirlo a `main`.
