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
        // Split the 3D stack out when it actually lands. Naming the chunks
        // before anything imports them produced an empty `three` chunk and a
        // 140 kB `r3f` chunk that nothing on the page ever fetched.
        manualChunks: undefined,
      },
    },
  },
})
