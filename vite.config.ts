import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/estudio-altea-publicaciones/",
  plugins: [react()],
});
