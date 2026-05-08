<template>
  <div class="wrap">
    <div class="card">
      <h1>เข้าสู่ระบบหลังบ้าน</h1>
      <p class="sub">บัญชี Super Admin เท่านั้น</p>
      <p v-if="reason === 'forbidden'" class="warn">บัญชีนี้ไม่มีสิทธิ์ Super Admin</p>
      <form class="form" @submit.prevent="submit">
        <label>
          <span>อีเมล</span>
          <input v-model="email" type="email" required autocomplete="email" class="input">
        </label>
        <label>
          <span>รหัสผ่าน</span>
          <input v-model="password" type="password" required autocomplete="current-password" class="input">
        </label>
        <p v-if="error" class="err">{{ error }}</p>
        <button type="submit" class="btn" :disabled="loading">เข้าสู่ระบบ</button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const route = useRoute()
const { login, token, apiFetch } = useOneHealthAuth()
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const reason = computed(() => route.query.reason as string | undefined)

onMounted(async () => {
  if (!token.value) return
  try {
    const res = await apiFetch<{ user: { is_super_admin?: boolean } }>('/api/v1/onehealth/auth/me')
    if (res.user?.is_super_admin) {
      await navigateTo('/')
    }
  }
  catch {
    // stay on login
  }
})

async function submit () {
  error.value = ''
  loading.value = true
  try {
    const res = await login(email.value, password.value)
    if (!res.user?.is_super_admin) {
      error.value = 'บัญชีนี้ไม่มีสิทธิ์ Super Admin'
      await useOneHealthAuth().logout()
      return
    }
    await navigateTo('/')
  }
  catch (e: any) {
    error.value = e?.data?.message || 'เข้าสู่ระบบไม่สำเร็จ'
  }
  finally {
    loading.value = false
  }
}
</script>

<style scoped>
.wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(160deg, #0f172a 0%, #1e3a8a 100%);
  padding: 1rem;
}
.card {
  width: 100%;
  max-width: 400px;
  background: #fff;
  border-radius: 16px;
  padding: 1.75rem;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
}
h1 {
  margin: 0 0 0.35rem;
  font-size: 1.35rem;
}
.sub {
  margin: 0 0 1rem;
  color: #64748b;
  font-size: 0.9rem;
}
.warn {
  margin: 0 0 0.75rem;
  padding: 0.5rem 0.65rem;
  background: #fef3c7;
  color: #92400e;
  border-radius: 8px;
  font-size: 0.85rem;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
label span {
  display: block;
  font-weight: 600;
  margin-bottom: 0.25rem;
  font-size: 0.88rem;
}
.input {
  width: 100%;
  padding: 0.65rem 0.75rem;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  font-size: 1rem;
  box-sizing: border-box;
}
.btn {
  padding: 0.75rem;
  border-radius: 10px;
  border: none;
  background: #1d4ed8;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
  margin-top: 0.25rem;
}
.err {
  color: #b91c1c;
  margin: 0;
  font-size: 0.88rem;
}
</style>
