const PUBLIC_ROUTES = new Set(['/login', '/register'])

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()

  if (!authStore.initialized) {
    await authStore.restoreSession()
  }

  const isPublic = PUBLIC_ROUTES.has(to.path)

  if (!authStore.isAuthenticated && !isPublic) {
    return navigateTo('/login')
  }

  if (authStore.isAuthenticated && isPublic) {
    return navigateTo('/')
  }
})
