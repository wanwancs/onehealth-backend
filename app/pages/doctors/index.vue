<template>
  <div>
    <div class="head">
      <h1 class="title">แพทย์</h1>
      <NuxtLink to="/doctors/new" class="btn-primary">+ เพิ่มแพทย์</NuxtLink>
    </div>
    <p v-if="filterHint" class="hint">{{ filterHint }}</p>
    <div class="toolbar">
      <input v-model="q" type="search" class="input" placeholder="ค้นหาชื่อ" @keyup.enter="load(1)">
      <button type="button" class="btn-secondary" @click="load(1)">ค้นหา</button>
      <NuxtLink v-if="route.query.clinic_id" to="/doctors" class="btn-secondary">ล้างตัวกรอง</NuxtLink>
    </div>
    <p v-if="err" class="err">{{ err }}</p>
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>ชื่อ</th>
            <th>สาขา / คลินิก</th>
            <th>คะแนน</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in rows" :key="d.id">
            <td>{{ d.id }}</td>
            <td>{{ d.display_name }}</td>
            <td class="muted">
              {{ d.branch?.name }} · {{ d.branch?.clinic?.name }}
            </td>
            <td>{{ d.rating ?? '—' }}</td>
            <td class="actions">
              <NuxtLink :to="`/doctors/${d.id}`" class="link">แก้ไข</NuxtLink>
            </td>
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
type DoctorRow = {
  id: number
  display_name: string
  rating?: string | number | null
  branch?: { name: string; clinic?: { name: string } }
}

type Paginate = {
  data: DoctorRow[]
  current_page: number
  last_page: number
  total: number
}

const route = useRoute()
const { apiFetch } = useOneHealthAuth()
const q = ref('')
const rows = ref<DoctorRow[]>([])
const meta = ref<{ current_page: number; last_page: number; total: number } | null>(null)
const err = ref('')

const filterHint = computed(() => {
  const cid = route.query.clinic_id
  const bid = route.query.branch_id
  if (bid) return `กรองตามสาขา ID: ${bid}`
  if (cid) return `กรองตามคลินิก ID: ${cid}`
  return ''
})

async function load (page = 1) {
  err.value = ''
  try {
    const params = new URLSearchParams({ page: String(page), per_page: '20' })
    if (q.value.trim()) params.set('q', q.value.trim())
    const cid = route.query.clinic_id
    const bid = route.query.branch_id
    if (bid) params.set('branch_id', String(bid))
    else if (cid) params.set('clinic_id', String(cid))
    const res = await apiFetch<Paginate>(`/api/v1/admin/nutmor/doctors?${params}`)
    rows.value = res.data
    meta.value = {
      current_page: res.current_page,
      last_page: res.last_page,
      total: res.total,
    }
  }
  catch (e: any) {
    err.value = e?.data?.message || 'โหลดไม่สำเร็จ'
  }
}

watch(
  () => [route.query.clinic_id, route.query.branch_id],
  () => load(1),
  { immediate: true },
)
</script>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.5rem;
}
.title { margin: 0; font-size: 1.5rem; }
.hint { color: #475569; font-size: 0.9rem; margin: 0 0 0.5rem; }
.toolbar { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
.input {
  min-width: 200px;
  flex: 1;
  max-width: 320px;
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
}
.btn-secondary {
  background: #fff;
  border: 1px solid #cbd5e1;
  padding: 0.5rem 0.85rem;
  border-radius: 8px;
  font-weight: 600;
  text-decoration: none;
  color: inherit;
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
th { background: #f8fafc; font-weight: 700; }
.muted { color: #64748b; }
.actions { text-align: right; }
.link { color: #1d4ed8; font-weight: 600; text-decoration: none; }
.pager { display: flex; align-items: center; gap: 0.75rem; margin-top: 1rem; }
.meta { font-size: 0.85rem; color: #64748b; }
</style>
