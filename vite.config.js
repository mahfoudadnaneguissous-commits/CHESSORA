
import { defineConfig } from 'vite'
import { resolve } from 'node:path'

export default defineConfig({
    base: '/CHESSORA/',

    input: {
        main: resolve(import.meta.dirname, 'index.html'),
        explore: resolve(import.meta.dirname, 'explore.html'),
        learn: resolve(import.meta.dirname, 'learn.html'),
        goldenMoves: resolve(import.meta.dirname, 'golden-moves.html'),
    },
})
