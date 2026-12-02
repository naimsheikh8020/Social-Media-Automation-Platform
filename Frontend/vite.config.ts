// import { defineConfig } from "vite";
// import react, { reactCompilerPreset } from "@vitejs/plugin-react";
// import babel from "@rolldown/plugin-babel";
// import tailwindcss from "@tailwindcss/vite";

// // https://vite.dev/config/
// export default defineConfig({
//     plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
// });
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  server: {
    port: 5173, // optional, just to be explicit
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true, // rewrites the Host header to localhost:3000
        // Do NOT set `secure: false` — that's only for https targets
      },
    },
  },
});