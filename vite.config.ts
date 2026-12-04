import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
const base = process.env.GITHUB_PAGES === 'true' ? '/Phonics_study/' : '/';
export default defineConfig({base,plugins:[react(),VitePWA({registerType:'autoUpdate',manifest:{name:'소리쏙 단어패드',short_name:'소리쏙',lang:'ko',theme_color:'#286859',background_color:'#f7f6f0',display:'standalone',start_url:base,scope:base,icons:[{src:`${base}icons/icon-192.png`,sizes:'192x192',type:'image/png',purpose:'any'},{src:`${base}icons/icon-512.png`,sizes:'512x512',type:'image/png',purpose:'any maskable'}]},workbox:{globPatterns:['**/*.{js,css,html,svg,png,mp3}'],runtimeCaching:[{urlPattern:/^https:\/\/.*(?:tesseract|jsdelivr).*$/,handler:'CacheFirst',options:{cacheName:'ocr-assets',expiration:{maxEntries:30}}}]}})],test:{environment:'jsdom',setupFiles:['./src/testSetup.ts'],include:['src/**/*.test.{ts,tsx}']}});
