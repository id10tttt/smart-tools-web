import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const DEFAULT_COS_ORIGIN = 'https://giggletrade-1257877234.cos.ap-hongkong.myqcloud.com'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const cosOrigin = (env.VITE_COS_ORIGIN || DEFAULT_COS_ORIGIN).replace(/\/$/, '')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/manifests/desktop.json': {
          target: cosOrigin,
          changeOrigin: true,
          rewrite: () => '/latest/manifest.json',
        },
        '/manifests/android.json': {
          target: cosOrigin,
          changeOrigin: true,
          rewrite: () => '/android/release/latest/manifest.json',
        },
      },
    },
  }
})
