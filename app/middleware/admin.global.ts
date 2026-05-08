export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/login') {
    return
  }

  const { token, apiFetch, logout } = useOneHealthAuth()

  if (!token.value) {
    return navigateTo('/login')
  }

  try {
    const res = await apiFetch<{ user: { is_super_admin?: boolean } }>('/api/v1/onehealth/auth/me')
    if (!res.user?.is_super_admin) {
      await logout()
      return navigateTo('/login?reason=forbidden')
    }
  }
  catch {
    await logout()
    return navigateTo('/login')
  }
})
