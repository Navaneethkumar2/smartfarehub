import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Reload the browser when backend files change (nodemon restarts the API;
// we wait a moment so it is back up before the page refetches data).
function reloadOnServerChange() {
  return {
    name: "reload-on-server-change",
    configureServer(server) {
      const dir = path.resolve(__dirname, "../server/src");
      server.watcher.add(dir);
      let timer;
      server.watcher.on("change", (file) => {
        if (!file.startsWith(dir)) return;
        clearTimeout(timer);
        timer = setTimeout(() => server.ws.send({ type: "full-reload" }), 1500);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), reloadOnServerChange()],
  build: { rollupOptions: { output: { manualChunks: { react: ["react", "react-dom", "react-router-dom"] } } } },
  server: { port: 5173, proxy: { "/api": "http://localhost:5000", "/uploads": "http://localhost:5000" } },
});
