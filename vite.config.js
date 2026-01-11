import { resolve } from 'path'
import { defineConfig } from 'vite'

    
  
export default {
  root: resolve(__dirname, 'src'),
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
        login: resolve(__dirname, 'src/views/authentication/login.html'),
        create_account: resolve(__dirname, 'src/views/create_account/create_account.html')
      }
    },
    outDir: '../dist'
  },
  server: {
    port: 8080
  },
  // Optional: Silence Sass deprecation warnings. See note below.
  css: {
     preprocessorOptions: {
        scss: {
          silenceDeprecations: [
            'import',
            'mixed-decls',
            'color-functions',
            'global-builtin',
          ],
        },
     },
  },
  base: "/Fund-batch"
}

