import { resolve } from 'path'
import { defineConfig } from 'vite'

    
  
export default {
  root: resolve(__dirname, 'src'),
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
        login: resolve(__dirname, 'src/views/authentication/login.html'),
        create_account: resolve(__dirname, 'src/views/create_account/create_account.html'),
        dashboard: resolve(__dirname, 'src/views/dashboard/dashboard.html'),
        loans_debts: resolve(__dirname, 'src/views/loans_debts/loans_debts.html'),
        notification: resolve(__dirname, 'src/views/notification/notification.html'),
        spare_objectives: resolve(__dirname, 'src/views/spare_objectives/spare_objectives.html'),
        profile: resolve(__dirname, 'src/views/profile/profile_page.html'),
        transaction: resolve(__dirname, 'src/views/transaction/transaction.html'),
        nothing: resolve(__dirname, "src/views/spare_objectives/nothing.html")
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
}

