import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages では https://masatakeya.github.io/sudoku/ で配信される
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/sudoku/' : '/',
  plugins: [react()],
}));
