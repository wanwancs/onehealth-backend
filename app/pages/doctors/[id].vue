<template>
  <div>
    <div class="head">
      <NuxtLink to="/doctors" class="back">← รายการแพทย์</NuxtLink>
    </div>
    <p v-if="loadErr" class="err">{{ loadErr }}</p>
    <template v-else-if="doctor">
      <h1 class="title">{{ doctor.display_name }}</h1>
      <p class="sub">ID {{ doctor.id }} · {{ doctor.branch?.clinic?.name }} / {{ doctor.branch?.name }}</p>
      <p v-if="saveErr" class="err">{{ saveErr }}</p>
      <form class="card" @submit.prevent="save">
        <label class="field">
          <span>สาขา</span>
          <select v-model.number="edit.clinic_branch_id" required class="input">
            <option v-for="o in flatBranches" :key="o.id" :value="o.id">
              {{ o.label }}
            </option>
          </select>
        </label>
        <label class="field">
          <span>ชื่อที่แสดง</span>
          <input v-model="edit.display_name" required class="input">
        </label>
        <label class="field">
          <span>ความเชี่ยวชาญ</span>
          <input v-model="edit.specialty" class="input">
        </label>
        <label class="field">
          <span>รูป (URL)</span>
          <input v-model="edit.avatar_url" class="input">
        </label>
        <div class="row2">
          <label class="field">
            <span>คะแนน</span>
            <input v-model.number="edit.rating" type="number" step="0.01" min="0" max="5" class="input">
          </label>
          <label class="field">
            <span>รีวิว</span>
            <input v-model.number="edit.review_count" type="number" min="0" class="input">
          </label>
        </div>
        <label class="field">
          <span>OneHealth user ID</span>
          <input v-model.number="edit.onehealth_user_id" type="number" min="1" class="input" placeholder="ว่างได้">
        </label>
        <div class="actions">
          <button type="button" class="btn-danger" @click="remove">ลบแพทย์</button>
          <button type="submit" class="btn-primary" :disabled="saving">บันทึก</button>
        </div>
      </form>
    </template>
  </div>
</template>

<script setup lang="ts">
type DoctorDetail = {
  id: number
  clinic_branch_id: number
  display_name: string
  specialty: string | null
  avatar_url: string | null
  rating: string | number | null
  review_count: number
  onehealth_user_id: number | null
  branch?: { id: number; name: string; clinic?: { id: number; name: string } }
}

type BranchOpt = { id: number; name: string; clinic?: { name: string } }

const route = useRoute()
const id = computed(() => route.params.id as string)
const { apiFetch } = useOneHealthAuth()

const doctor = ref<DoctorDetail | null>(null)
const flatBranches = ref<{ id: number; label: string }[]>([])
const loadErr = ref('')
const saveErr = ref('')
const saving = ref(false)

const edit = reactive({
  clinic_branch_id: 0,
  display_name: '',
  specialty: '',
  avatar_url: '',
  rating: null as number | null,
  review_count: 0,
  onehealth_user_id: null as number | null,
})

async function loadBranches () {
  type ClinicPage = { data: { id: number; name: string; branches: BranchOpt[] }[] }
  const res = await apiFetch<ClinicPage>('/api/v1/admin/nutmor/clinics?per_page=100&include=branches')
  const list: { id: number; label: string }[] = []
  for (const c of res.data) {
    for (const b of c.branches || []) {
      list.push({ id: b.id, label: `${c.name} — ${b.name}` })
    }
  }
  flatBranches.value = list
}

async function load () {
  loadErr.value = ''
  try {
    await loadBranches()
    const res = await apiFetch<{ data: DoctorDetail }>(`/api/v1/admin/nutmor/doctors/${id.value}`)
    doctor.value = res.data
    sync(res.data)
  }
  catch (e: any) {
    loadErr.value = e?.data?.message || 'โหลดไม่สำเร็จ'
  }
}

function sync (d: DoctorDetail) {
  edit.clinic_branch_id = d.clinic_branch_id
  edit.display_name = d.display_name
  edit.specialty = d.specialty || ''
  edit.avatar_url = d.avatar_url || ''
  edit.rating = d.rating === null || d.rating === undefined ? null : Number(d.rating)
  edit.review_count = d.review_count ?? 0
  edit.onehealth_user_id = d.onehealth_user_id
}

async function save () {
  saveErr.value = ''
  saving.value = true
  try {
    const uid = edit.onehealth_user_id
    const body: Record<string, unknown> = {
      clinic_branch_id: edit.clinic_branch_id,
      display_name: edit.display_name,
      specialty: edit.specialty || null,
      avatar_url: edit.avatar_url || null,
      rating: edit.rating,
      review_count: edit.review_count,
      onehealth_user_id: uid != null && !Number.isNaN(Number(uid)) ? Number(uid) : null,
    }
    const res = await apiFetch<{ data: DoctorDetail }>(`/api/v1/admin/nutmor/doctors/${id.value}`, {
      method: 'PATCH',
      body,
    })
    doctor.value = res.data
    sync(res.data)
  }
  catch (e: any) {
    saveErr.value = e?.data?.message || JSON.stringify(e?.data?.errors || {}) || 'บันทึกไม่สำเร็จ'
  }
  finally {
    saving.value = false
  }
}

async function remove () {
  if (!confirm('ลบแพทย์รายนี้?')) return
  try {
    await apiFetch(`/api/v1/admin/nutmor/doctors/${id.value}`, { method: 'DELETE' })
    await navigateTo('/doctors')
  }
  catch (e: any) {
    saveErr.value = e?.data?.message || 'ลบไม่สำเร็จ'
  }
}

watch(id, () => load(), { immediate: true })
</script>

<style scoped>
.head { margin-bottom: 0.75rem; }
.back { color: #1d4ed8; font-weight: 600; text-decoration: none; }
.title { margin: 0; font-size: 1.5rem; }
.sub { color: #64748b; margin: 0.25rem 0 1rem; }
.err { color: #b91c1c; }
.card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.25rem;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.field span { display: block; font-weight: 600; margin-bottom: 0.35rem; font-size: 0.88rem; }
.input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.5rem 0.65rem;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
}
.row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  align-items: center;
  margin-top: 0.25rem;
}
.btn-primary {
  background: #1d4ed8;
  color: #fff;
  border: none;
  padding: 0.55rem 1.2rem;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
}
.btn-danger {
  margin-right: auto;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 0.5rem 0.85rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
@media (max-width: 640px) { .row2 { grid-template-columns: 1fr; } }
</style>
