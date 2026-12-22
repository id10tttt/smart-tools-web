import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const DEFAULT_COS_ORIGIN = 'https://giggletrade-1257877234.cos.ap-hongkong.myqcloud.com'
const DEFAULT_OMS_ORIGIN = 'https://oms.gigglefone.com'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const cosOrigin = (env.VITE_COS_ORIGIN || DEFAULT_COS_ORIGIN).replace(/\/$/, '')
  const omsOrigin = (env.VITE_OMS_API_ORIGIN || DEFAULT_OMS_ORIGIN).replace(/\/$/, '')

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
        '/api/v1/utils/rsa/public': {
          target: omsOrigin,
          changeOrigin: true,
        },
        '/api/v1/giggle/check/report/query': {
          target: omsOrigin,
          changeOrigin: true,
        },
        '/internal-api': {
          target: (env.VITE_BACKEND_API_ORIGIN || 'http://127.0.0.1:8100').replace(/\/$/, ''),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/internal-api/, '/api/v1'),
        },
      },
    },
  }
})
