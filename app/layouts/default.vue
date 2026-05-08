<template>
  <div class="shell">
    <aside class="aside">
      <div class="brand">OneHealth Admin</div>
      <nav class="nav">
        <NuxtLink to="/" class="nav-link" :class="{ active: route.path === '/' }">แดชบอร์ด</NuxtLink>
        <NuxtLink to="/clinics" class="nav-link" :class="{ active: route.path.startsWith('/clinics') }">คลินิก</NuxtLink>
        <NuxtLink to="/doctors" class="nav-link" :class="{ active: route.path.startsWith('/doctors') }">แพทย์</NuxtLink>
        <NuxtLink to="/users" class="nav-link" :class="{ active: route.path.startsWith('/users') }">ผู้ใช้</NuxtLink>
      </nav>
      <button type="button" class="logout" @click="logout">
        ออกจากระบบ
      </button>
    </aside>
    <main class="main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { logout } = useOneHealthAuth()
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;600;700&display=swap');
html, body {
  margin: 0;
  min-height: 100%;
  font-family: 'Noto Sans Thai', system-ui, sans-serif;
  background: #0f172a;
  color: #0f172a;
}
</style>

<style scoped>
.shell {
  display: flex;
  min-height: 100vh;
}
.aside {
  width: 220px;
  background: #020617;
  color: #e2e8f0;
  display: flex;
  flex-direction: column;
  padding: 1rem 0.75rem;
  gap: 1rem;
}
.brand {
  font-weight: 700;
  font-size: 1rem;
  padding: 0 0.5rem;
  color: #93c5fd;
}
.nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
}
.nav-link {
  color: #cbd5e1;
  text-decoration: none;
  padding: 0.55rem 0.65rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;
}
.nav-link:hover {
  background: rgba(148, 163, 184, 0.12);
}
.nav-link.active {
  background: #1d4ed8;
  color: #fff;
}
.logout {
  margin-top: auto;
  border: 1px solid #475569;
  background: transparent;
  color: #e2e8f0;
  padding: 0.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
.logout:hover {
  background: rgba(248, 113, 113, 0.15);
  border-color: #f87171;
  color: #fecaca;
}
.main {
  flex: 1;
  background: #f1f5f9;
  padding: 1.25rem 1.5rem;
  overflow: auto;
}
</style>
