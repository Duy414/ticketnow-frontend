export type ServiceHealth = 'UP' | 'MYSQL_DOWN' | 'REDIS_DOWN' | 'UNREACHABLE'

type HealthResponse = {
  status?: string
  components?: Record<string, { status: string } | undefined>
}

/** Hỏi một service xem nó và database của nó có hoạt động không. */
export async function getServiceHealth(name: string): Promise<ServiceHealth> {
  try {
    // Service trả mã 503 kèm nội dung khi MySQL hoặc Redis tắt, nên không kiểm tra response.ok.
    const response = await fetch(`/api/${name}/health`)
    const { status, components }: HealthResponse = await response.json()

    if (components?.db?.status === 'DOWN') return 'MYSQL_DOWN'
    if (components?.redis?.status === 'DOWN') return 'REDIS_DOWN'
    return status === 'UP' ? 'UP' : 'UNREACHABLE'
  } catch {
    return 'UNREACHABLE'
  }
}
