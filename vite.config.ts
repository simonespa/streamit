import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                stations: resolve(__dirname, 'stations.html'),
                about: resolve(__dirname, 'about.html'),
            },
        },
    },
});
