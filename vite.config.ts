import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  // Import models and compressed textures with `?url` so Vite emits them as
  // /assets/name-[hash].glb. The content hash is what makes an immutable
  // Cache-Control header safe: edit a mesh in Blender, the filename changes,
  // and only that one asset busts. Without the hash, `immutable` would pin
  // returning browsers to the stale file forever.
  assetsInclude: ['**/*.glb', '**/*.ktx2', '**/*.hdr'],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        // No manual chunking. The corridor is loaded with a dynamic import,
        // and Rollup's own split keeps three.js inside that async chunk.
        // Naming `three` in manualChunks instead promoted it to a chunk the
        // entry HTML preloads, which downloaded 680 kB on the title screen —
        // the exact cost the lazy import exists to avoid.
        manualChunks: undefined,
      },
    },
  },
})
