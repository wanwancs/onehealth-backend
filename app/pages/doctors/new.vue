<template>
  <div>
    <h1 class="title">เพิ่มแพทย์</h1>
    <p v-if="err" class="err">{{ err }}</p>
    <form class="card" @submit.prevent="submit">
      <label class="field">
        <span>สาขา <b class="req">*</b></span>
        <select v-model.number="form.clinic_branch_id" required class="input">
          <option value="" disabled>— เลือกสาขา —</option>
          <optgroup v-for="c in clinicOptions" :key="c.id" :label="c.name">
            <option v-for="b in c.branches" :key="b.id" :value="b.id">
              {{ b.name }}
            </option>
          </optgroup>
        </select>
      </label>
      <label class="field">
        <span>ชื่อที่แสดง <b class="req">*</b></span>
        <input v-model="form.display_name" required class="input">
      </label>
      <label class="field">
        <span>ความเชี่ยวชาญ</span>
        <input v-model="form.specialty" class="input">
      </label>
      <label class="field">
        <span>รูป (URL)</span>
        <input v-model="form.avatar_url" class="input">
      </label>
      <div class="row2">
        <label class="field">
          <span>คะแนน</span>
          <input v-model.number="form.rating" type="number" step="0.01" min="0" max="5" class="input">
        </label>
        <label class="field">
          <span>รีวิว</span>
          <input v-model.number="form.review_count" type="number" min="0" class="input">
        </label>
      </div>
      <label class="field">
        <span>OneHealth user ID (ถ้ามี)</span>
        <input v-model.number="form.onehealth_user_id" type="number" min="1" class="input" placeholder="ว่างได้">
      </label>
      <div class="actions">
        <NuxtLink to="/doctors" class="btn-secondary">ยกเลิก</NuxtLink>
        <button type="submit" class="btn-primary" :disabled="saving || !optionsLoaded">บันทึก</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
type BranchOpt = { id: number; name: string }
type ClinicOpt = { id: number; name: string; branches: BranchOpt[] }

const { apiFetch } = useOneHealthAuth()
const route = useRoute()
const err = ref('')
const saving = ref(false)
const optionsLoaded = ref(false)
const clinicOptions = ref<ClinicOpt[]>([])

const form = reactive({
  clinic_branch_id: '' as number | '',
  display_name: '',
  specialty: '',
  avatar_url: '',
  rating: null as number | null,
  review_count: 0,
  onehealth_user_id: null as number | null,
})

async function loadOptions () {
  try {
    type ClinicPage = { data: ClinicOpt[] }
    const res = await apiFetch<ClinicPage>('/api/v1/admin/nutmor/clinics?per_page=100&include=branches')
    clinicOptions.value = res.data.filter(c => c.branches?.length)
    const preBranch = route.query.branch_id
    if (preBranch) {
      form.clinic_branch_id = Number(preBranch)
    }
  }
  catch (e: any) {
    err.value = e?.data?.message || 'โหลดสาขาไม่สำเร็จ'
  }
  finally {
    optionsLoaded.value = true
  }
}

async function submit () {
  err.value = ''
  saving.value = true
  try {
    const body: Record<string, unknown> = {
      clinic_branch_id: form.clinic_branch_id,
      display_name: form.display_name,
      specialty: form.specialty || null,
      avatar_url: form.avatar_url || null,
      rating: form.rating,
      review_count: form.review_count || 0,
      onehealth_user_id: form.onehealth_user_id || null,
    }
    const res = await apiFetch<{ data: { id: number } }>('/api/v1/admin/nutmor/doctors', {
      method: 'POST',
      body,
    })
    await navigateTo(`/doctors/${res.data.id}`)
  }
  catch (e: any) {
    err.value = e?.data?.message || JSON.stringify(e?.data?.errors || {}) || 'บันทึกไม่สำเร็จ'
  }
  finally {
    saving.value = false
  }
}

onMounted(loadOptions)
</script>

<style scoped>
.title { margin: 0 0 1rem; font-size: 1.5rem; }
.err { color: #b91c1c; margin-bottom: 0.75rem; }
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
.req { color: #b91c1c; }
.input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.5rem 0.65rem;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
}
.row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.actions { display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 0.25rem; }
.btn-primary {
  background: #1d4ed8;
  color: #fff;
  border: none;
  padding: 0.55rem 1.2rem;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
}
.btn-secondary {
  background: #fff;
  border: 1px solid #cbd5e1;
  padding: 0.55rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  text-decoration: none;
  color: inherit;
}
@media (max-width: 640px) { .row2 { grid-template-columns: 1fr; } }
</style>
