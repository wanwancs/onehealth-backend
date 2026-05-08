<template>
  <div>
    <div class="head">
      <NuxtLink to="/clinics" class="back">← รายการคลินิก</NuxtLink>
    </div>
    <p v-if="loadErr" class="err">{{ loadErr }}</p>
    <template v-else-if="clinic">
      <h1 class="title">{{ clinic.name }}</h1>
      <p class="sub">Slug: <code>{{ clinic.slug }}</code></p>

      <section class="card">
        <h2>ข้อมูลคลินิก</h2>
        <p v-if="saveErr" class="err">{{ saveErr }}</p>
        <form class="grid" @submit.prevent="saveClinic">
          <label class="field">
            <span>ชื่อ</span>
            <input v-model="edit.name" required class="input">
          </label>
          <label class="field">
            <span>Slug</span>
            <input v-model="edit.slug" class="input">
          </label>
          <label class="field full">
            <span>คำอธิบาย</span>
            <textarea v-model="edit.description" rows="2" class="input" />
          </label>
          <label class="field full">
            <span>รูปปก (URL)</span>
            <input v-model="edit.cover_image_url" class="input">
          </label>
          <label class="field full">
            <span>ที่ตั้ง</span>
            <input v-model="edit.location_text" class="input">
          </label>
          <label class="field">
            <span>คะแนน</span>
            <input v-model.number="edit.rating" type="number" step="0.01" min="0" max="5" class="input">
          </label>
          <label class="field">
            <span>รีวิว</span>
            <input v-model.number="edit.review_count" type="number" min="0" class="input">
          </label>
          <label class="field full">
            <span>เผยแพร่</span>
            <input v-model="edit.published_at" type="datetime-local" class="input">
          </label>
          <div class="full actions">
            <button type="button" class="btn-danger" @click="removeClinic">ลบคลินิก</button>
            <button type="submit" class="btn-primary" :disabled="saving">บันทึก</button>
          </div>
        </form>
      </section>

      <section class="card">
        <div class="sec-head">
          <h2>สาขา</h2>
        </div>
        <p v-if="branchErr" class="err">{{ branchErr }}</p>
        <table class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>ชื่อ</th>
              <th>ที่อยู่</th>
              <th>แพทย์</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in clinic.branches" :key="b.id">
              <td>{{ b.id }}</td>
              <td>{{ b.name }}</td>
              <td class="muted">{{ b.address || '—' }}</td>
              <td>{{ b.doctors?.length ?? 0 }}</td>
              <td class="right">
                <button type="button" class="btn-link" @click="startEditBranch(b)">แก้ไข</button>
                <button type="button" class="btn-link danger" @click="deleteBranch(b)">ลบ</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="editingBranch" class="inline-form">
          <h3>แก้ไขสาขา #{{ editingBranch.id }}</h3>
          <div class="row2">
            <input v-model="branchForm.name" class="input" placeholder="ชื่อสาขา">
            <input v-model="branchForm.address" class="input" placeholder="ที่อยู่">
          </div>
          <div class="actions">
            <button type="button" class="btn-secondary" @click="editingBranch = null">ยกเลิก</button>
            <button type="button" class="btn-primary" @click="saveBranch">บันทึกสาขา</button>
          </div>
        </div>
        <div class="add-branch">
          <h3>เพิ่มสาขา</h3>
          <div class="row2">
            <input v-model="newBranch.name" class="input" placeholder="ชื่อสาขา *">
            <input v-model="newBranch.address" class="input" placeholder="ที่อยู่">
          </div>
          <button type="button" class="btn-primary" :disabled="!newBranch.name.trim()" @click="addBranch">เพิ่ม</button>
        </div>
      </section>

      <section class="card">
        <h2>แพทย์ในคลินิกนี้</h2>
        <NuxtLink :to="`/doctors?clinic_id=${clinic.id}`" class="btn-secondary">เปิดรายการแพทย์ (กรอง)</NuxtLink>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
type DoctorMini = { id: number; display_name: string }
type Branch = { id: number; name: string; address: string | null; doctors?: DoctorMini[] }
type ClinicDetail = {
  id: number
  name: string
  slug: string
  description: string | null
  cover_image_url: string | null
  location_text: string | null
  rating: string | number | null
  review_count: number
  published_at: string | null
  branches: Branch[]
}

const route = useRoute()
const id = computed(() => route.params.id as string)
const { apiFetch } = useOneHealthAuth()

const clinic = ref<ClinicDetail | null>(null)
const loadErr = ref('')
const saveErr = ref('')
const branchErr = ref('')
const saving = ref(false)

const edit = reactive({
  name: '',
  slug: '',
  description: '',
  cover_image_url: '',
  location_text: '',
  rating: null as number | null,
  review_count: 0,
  published_at: '',
})

const newBranch = reactive({ name: '', address: '' })
const editingBranch = ref<Branch | null>(null)
const branchForm = reactive({ name: '', address: '' })

function toLocalInput (iso: string | null) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

async function load () {
  loadErr.value = ''
  try {
    const res = await apiFetch<{ data: ClinicDetail }>(`/api/v1/admin/nutmor/clinics/${id.value}`)
    clinic.value = res.data
    syncEdit(res.data)
  }
  catch (e: any) {
    loadErr.value = e?.data?.message || 'โหลดไม่สำเร็จ'
  }
}

function syncEdit (c: ClinicDetail) {
  edit.name = c.name
  edit.slug = c.slug
  edit.description = c.description || ''
  edit.cover_image_url = c.cover_image_url || ''
  edit.location_text = c.location_text || ''
  edit.rating = c.rating === null || c.rating === undefined ? null : Number(c.rating)
  edit.review_count = c.review_count ?? 0
  edit.published_at = toLocalInput(c.published_at)
}

async function saveClinic () {
  saveErr.value = ''
  saving.value = true
  try {
    const body: Record<string, unknown> = {
      name: edit.name,
      slug: edit.slug,
      description: edit.description || null,
      cover_image_url: edit.cover_image_url || null,
      location_text: edit.location_text || null,
      rating: edit.rating,
      review_count: edit.review_count,
      published_at: edit.published_at ? new Date(edit.published_at).toISOString() : null,
    }
    const res = await apiFetch<{ data: ClinicDetail }>(`/api/v1/admin/nutmor/clinics/${id.value}`, {
      method: 'PATCH',
      body,
    })
    clinic.value = res.data
    syncEdit(res.data)
  }
  catch (e: any) {
    saveErr.value = e?.data?.message || JSON.stringify(e?.data?.errors || {}) || 'บันทึกไม่สำเร็จ'
  }
  finally {
    saving.value = false
  }
}

async function removeClinic () {
  if (!confirm('ลบคลินิกและสาขา/แพทย์ที่เกี่ยวข้อง?')) return
  try {
    await apiFetch(`/api/v1/admin/nutmor/clinics/${id.value}`, { method: 'DELETE' })
    await navigateTo('/clinics')
  }
  catch (e: any) {
    saveErr.value = e?.data?.message || 'ลบไม่สำเร็จ'
  }
}

function startEditBranch (b: Branch) {
  editingBranch.value = b
  branchForm.name = b.name
  branchForm.address = b.address || ''
}

async function saveBranch () {
  if (!editingBranch.value) return
  branchErr.value = ''
  try {
    await apiFetch(`/api/v1/admin/nutmor/clinic-branches/${editingBranch.value.id}`, {
      method: 'PATCH',
      body: { name: branchForm.name, address: branchForm.address || null },
    })
    editingBranch.value = null
    await load()
  }
  catch (e: any) {
    branchErr.value = e?.data?.message || 'บันทึกสาขาไม่สำเร็จ'
  }
}

async function deleteBranch (b: Branch) {
  if (!confirm(`ลบสาขา "${b.name}" และแพทย์ใต้สาขานี้?`)) return
  branchErr.value = ''
  try {
    await apiFetch(`/api/v1/admin/nutmor/clinic-branches/${b.id}`, { method: 'DELETE' })
    await load()
  }
  catch (e: any) {
    branchErr.value = e?.data?.message || 'ลบสาขาไม่สำเร็จ'
  }
}

async function addBranch () {
  branchErr.value = ''
  try {
    await apiFetch(`/api/v1/admin/nutmor/clinics/${id.value}/branches`, {
      method: 'POST',
      body: { name: newBranch.name.trim(), address: newBranch.address || null },
    })
    newBranch.name = ''
    newBranch.address = ''
    await load()
  }
  catch (e: any) {
    branchErr.value = e?.data?.message || 'เพิ่มสาขาไม่สำเร็จ'
  }
}

watch(id, () => load(), { immediate: true })
</script>

<style scoped>
.head { margin-bottom: 0.75rem; }
.back {
  color: #1d4ed8;
  font-weight: 600;
  text-decoration: none;
}
.title { margin: 0; font-size: 1.5rem; }
.sub { color: #64748b; margin: 0.25rem 0 1rem; }
.err { color: #b91c1c; }
.card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.1rem 1.25rem;
  margin-bottom: 1rem;
}
.card h2 { margin: 0 0 0.75rem; font-size: 1.1rem; }
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
}
.field span { display: block; font-weight: 600; font-size: 0.82rem; margin-bottom: 0.25rem; }
.field.full { grid-column: 1 / -1; }
.input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.45rem 0.55rem;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
}
.actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  align-items: center;
}
.full.actions { grid-column: 1 / -1; margin-top: 0.25rem; }
.btn-primary {
  background: #1d4ed8;
  color: #fff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
}
.btn-secondary {
  display: inline-block;
  background: #fff;
  border: 1px solid #cbd5e1;
  padding: 0.45rem 0.85rem;
  border-radius: 8px;
  font-weight: 600;
  text-decoration: none;
  color: inherit;
  margin-top: 0.5rem;
}
.btn-danger {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 0.5rem 0.85rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  margin-right: auto;
}
.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}
th, td {
  text-align: left;
  padding: 0.5rem 0.4rem;
  border-bottom: 1px solid #e2e8f0;
}
.muted { color: #64748b; }
.right { text-align: right; white-space: nowrap; }
.btn-link {
  background: none;
  border: none;
  color: #1d4ed8;
  font-weight: 600;
  cursor: pointer;
  margin-left: 0.35rem;
}
.btn-link.danger { color: #b91c1c; }
.add-branch, .inline-form {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px dashed #e2e8f0;
}
.row2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin: 0.5rem 0;
}
.sec-head { display: flex; justify-content: space-between; align-items: center; }
@media (max-width: 700px) {
  .grid { grid-template-columns: 1fr; }
  .row2 { grid-template-columns: 1fr; }
}
</style>
