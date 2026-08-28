import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  /* `strictPort` para o servidor FALHAR em vez de pular para a porta
     seguinte. Sem isso, instâncias antigas de outro projeto ocupam a
     porta e este sobe numa qualquer — e a gente abre o endereço certo
     achando que está vendo esta página, quando é a do vizinho. */
  server: { host: true, port: 5175, strictPort: true },
  preview: { host: true, allowedHosts: true },
});
