<template>
  <div>
    <div class="head">
      <h1 class="title">คลินิก</h1>
      <NuxtLink to="/clinics/new" class="btn-primary">+ เพิ่มคลินิก</NuxtLink>
    </div>
    <div class="toolbar">
      <input v-model="q" type="search" class="input" placeholder="ค้นหาชื่อหรือ slug" @keyup.enter="load(1)">
      <button type="button" class="btn-secondary" @click="load(1)">ค้นหา</button>
    </div>
    <p v-if="err" class="err">{{ err }}</p>
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>ชื่อ</th>
            <th>Slug</th>
            <th>สาขา</th>
            <th>เผยแพร่</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in rows" :key="c.id">
            <td>{{ c.id }}</td>
            <td>{{ c.name }}</td>
            <td class="muted">{{ c.slug }}</td>
            <td>{{ c.branches_count ?? '—' }}</td>
            <td>{{ c.published_at ? 'ใช่' : 'ไม่' }}</td>
            <td class="actions">
              <NuxtLink :to="`/clinics/${c.id}`" class="link">จัดการ</NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="meta" class="pager">
      <button type="button" :disabled="meta.current_page <= 1" class="btn-secondary" @click="load(meta.current_page - 1)">
        ก่อนหน้า
      </button>
      <span class="meta">หน้า {{ meta.current_page }} / {{ meta.last_page }} ({{ meta.total }} รายการ)</span>
      <button type="button" :disabled="meta.current_page >= meta.last_page" class="btn-secondary" @click="load(meta.current_page + 1)">
        ถัดไป
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
type ClinicRow = {
  id: number
  name: string
  slug: string
  published_at: string | null
  branches_count?: number
}

type Paginate = {
  data: ClinicRow[]
  current_page: number
  last_page: number
  total: number
}

const { apiFetch } = useOneHealthAuth()
const q = ref('')
const rows = ref<ClinicRow[]>([])
const meta = ref<{ current_page: number; last_page: number; total: number } | null>(null)
const err = ref('')

async function load (page = 1) {
  err.value = ''
  try {
    const params = new URLSearchParams({ page: String(page), per_page: '20' })
    if (q.value.trim()) params.set('q', q.value.trim())
    const res = await apiFetch<Paginate>(`/api/v1/admin/nutmor/clinics?${params}`)
    rows.value = res.data
    meta.value = {
      current_page: res.current_page,
      last_page: res.last_page,
      total: res.total,
    }
  }
  catch (e: any) {
    err.value = e?.data?.message || 'โหลดข้อมูลไม่สำเร็จ'
  }
}

onMounted(() => load(1))
</script>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}
.title {
  margin: 0;
  font-size: 1.5rem;
}
.toolbar {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
.input {
  min-width: 220px;
  flex: 1;
  max-width: 360px;
  padding: 0.5rem 0.65rem;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
}
.btn-primary {
  background: #1d4ed8;
  color: #fff;
  padding: 0.55rem 1rem;
  border-radius: 8px;
  font-weight: 700;
  text-decoration: none;
  border: none;
  cursor: pointer;
}
.btn-secondary {
  background: #fff;
  border: 1px solid #cbd5e1;
  padding: 0.5rem 0.85rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
.err { color: #b91c1c; }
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
th {
  background: #f8fafc;
  font-weight: 700;
}
.muted { color: #64748b; }
.actions { text-align: right; }
.link {
  color: #1d4ed8;
  font-weight: 600;
  text-decoration: none;
}
.pager {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
}
.meta {
  font-size: 0.85rem;
  color: #64748b;
}
</style>
