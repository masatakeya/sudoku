/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4F7FA', // 方眼ノートの紙
        rule: '#C9D6E3', // 方眼の細線
        ink: '#23395B', // 印刷インク（最初からある数字・太線）
        pen: '#2457C5', // 青ペン（自分で書いた数字）
        graphite: '#868B93', // 鉛筆（メモ）
        redpen: '#D7263D', // 赤ペン（間違い・花丸）
        marker: '#FFE27A', // 蛍光ペン（選択中）
        tint: '#E6EDF5', // 同じ行・列・ブロック
      },
      fontFamily: {
        hand: ['"Klee One"', '"Hiragino Maru Gothic ProN"', 'cursive'],
        sans: ['"Zen Kaku Gothic New"', '"Hiragino Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
