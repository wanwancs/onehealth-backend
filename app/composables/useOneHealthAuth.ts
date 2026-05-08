const STORAGE_KEY = 'onehealth_admin_token'

export function useOneHealthAuth () {
  const token = useState<string | null>('onehealth_admin_token', () => null)
  const config = useRuntimeConfig()

  if (import.meta.client && token.value === null) {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      token.value = stored
    }
  }

  function persist (value: string | null) {
    token.value = value
    if (import.meta.client) {
      if (value) {
        localStorage.setItem(STORAGE_KEY, value)
      }
      else {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
  }

  async function apiFetch<T> (path: string, options: Record<string, unknown> = {}): Promise<T> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    }
    if (token.value) {
      headers.Authorization = `Bearer ${token.value}`
    }
    return await $fetch<T>(`${config.public.apiBase}${path}`, {
      ...options,
      headers,
    })
  }

  async function login (email: string, password: string) {
    const res = await apiFetch<{
      token: string
      user: { id: number; name: string; email: string; is_super_admin?: boolean }
    }>('/api/v1/onehealth/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    persist(res.token)
    return res
  }

  async function logout () {
    try {
      await apiFetch('/api/v1/onehealth/auth/logout', { method: 'POST' })
    }
    catch {
      // ignore
    }
    persist(null)
    await navigateTo('/login')
  }

  return {
    token,
    apiFetch,
    login,
    logout,
  }
}
