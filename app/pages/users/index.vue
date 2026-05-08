<template>
  <div>
    <h1 class="title">ผู้ใช้ OneHealth</h1>
    <p v-if="err" class="err">{{ err }}</p>
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>ชื่อ</th>
            <th>อีเมล</th>
            <th>Super Admin</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in rows" :key="u.id">
            <td>{{ u.id }}</td>
            <td>{{ u.name }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.is_super_admin ? 'ใช่' : 'ไม่' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="meta" class="pager">
      <button type="button" :disabled="meta.current_page <= 1" class="btn-secondary" @click="load(meta.current_page - 1)">ก่อนหน้า</button>
      <span class="meta">หน้า {{ meta.current_page }} / {{ meta.last_page }}</span>
      <button type="button" :disabled="meta.current_page >= meta.last_page" class="btn-secondary" @click="load(meta.current_page + 1)">ถัดไป</button>
    </div>
  </div>
</template>

<script setup lang="ts">
type UserRow = {
  id: number
  name: string
  email: string
  is_super_admin?: boolean
}

type Paginate = {
  data: UserRow[]
  current_page: number
  last_page: number
}

const { apiFetch } = useOneHealthAuth()
const rows = ref<UserRow[]>([])
const meta = ref<{ current_page: number; last_page: number } | null>(null)
const err = ref('')

async function load (page = 1) {
  err.value = ''
  try {
    const res = await apiFetch<Paginate>(`/api/v1/admin/users?per_page=30&page=${page}`)
    rows.value = res.data
    meta.value = { current_page: res.current_page, last_page: res.last_page }
  }
  catch (e: any) {
    err.value = e?.data?.message || 'โหลดไม่สำเร็จ'
  }
}

onMounted(() => load(1))
</script>

<style scoped>
.title { margin: 0 0 1rem; font-size: 1.5rem; }
.err { color: #b91c1c; margin-bottom: 0.75rem; }
.table-wrap {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: auto;
}
.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
th, td {
  text-align: left;
  padding: 0.65rem 0.85rem;
  border-bottom: 1px solid #e2e8f0;
}
th { background: #f8fafc; font-weight: 700; }
.pager { display: flex; align-items: center; gap: 0.75rem; margin-top: 1rem; }
.meta { font-size: 0.85rem; color: #64748b; }
.btn-secondary {
  background: #fff;
  border: 1px solid #cbd5e1;
  padding: 0.5rem 0.85rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
</style>
