import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      strictPort: true,
      // Chuyển từng nhóm API sang đúng service, nhờ vậy khi phát triển không cần cấu hình CORS.
      proxy: {
        '/api/account': env.ACCOUNT_SERVICE_URL || 'http://localhost:8081',
        '/api/event': env.EVENT_SERVICE_URL || 'http://localhost:8082',
        '/api/booking': env.BOOKING_SERVICE_URL || 'http://localhost:8083',
      },
    },
  }
})
