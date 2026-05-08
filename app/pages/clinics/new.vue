<template>
  <div>
    <h1 class="title">เพิ่มคลินิก</h1>
    <p v-if="err" class="err">{{ err }}</p>
    <form class="card" @submit.prevent="submit">
      <label class="field">
        <span>ชื่อ <b class="req">*</b></span>
        <input v-model="form.name" required class="input">
      </label>
      <label class="field">
        <span>Slug (ว่างได้ — ระบบสร้างให้)</span>
        <input v-model="form.slug" class="input">
      </label>
      <label class="field">
        <span>คำอธิบาย</span>
        <textarea v-model="form.description" rows="3" class="input" />
      </label>
      <label class="field">
        <span>รูปปก (URL)</span>
        <input v-model="form.cover_image_url" class="input">
      </label>
      <label class="field">
        <span>ที่ตั้ง (ข้อความ)</span>
        <input v-model="form.location_text" class="input">
      </label>
      <div class="row2">
        <label class="field">
          <span>คะแนน (0–5)</span>
          <input v-model.number="form.rating" type="number" step="0.01" min="0" max="5" class="input">
        </label>
        <label class="field">
          <span>จำนวนรีวิว</span>
          <input v-model.number="form.review_count" type="number" min="0" class="input">
        </label>
      </div>
      <label class="field">
        <span>เผยแพร่ (วันที่-เวลา — ว่าง = ยังไม่เผยแพร่)</span>
        <input v-model="form.published_at" type="datetime-local" class="input">
      </label>
      <fieldset class="fieldset">
        <legend>สาขาเริ่มต้น (ไม่บังคับ)</legend>
        <div v-for="(b, i) in branches" :key="i" class="branch-row">
          <input v-model="b.name" class="input" placeholder="ชื่อสาขา">
          <input v-model="b.address" class="input" placeholder="ที่อยู่">
          <button type="button" class="btn-ghost" @click="removeBranch(i)">ลบ</button>
        </div>
        <button type="button" class="btn-secondary" @click="addBranch">+ เพิ่มสาขา</button>
      </fieldset>
      <div class="actions">
        <NuxtLink to="/clinics" class="btn-secondary">ยกเลิก</NuxtLink>
        <button type="submit" class="btn-primary" :disabled="saving">บันทึก</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
const { apiFetch } = useOneHealthAuth()
const err = ref('')
const saving = ref(false)
const form = reactive({
  name: '',
  slug: '',
  description: '',
  cover_image_url: '',
  location_text: '',
  rating: null as number | null,
  review_count: 0,
  published_at: '',
})
const branches = ref<{ name: string; address: string }[]>([])

function addBranch () {
  branches.value.push({ name: '', address: '' })
}
function removeBranch (i: number) {
  branches.value.splice(i, 1)
}

async function submit () {
  err.value = ''
  saving.value = true
  try {
    const body: Record<string, unknown> = {
      name: form.name,
      slug: form.slug || undefined,
      description: form.description || null,
      cover_image_url: form.cover_image_url || null,
      location_text: form.location_text || null,
      rating: form.rating == null || Number.isNaN(Number(form.rating)) ? null : form.rating,
      review_count: form.review_count || 0,
      published_at: form.published_at ? new Date(form.published_at).toISOString() : null,
    }
    const filled = branches.value.filter(b => b.name.trim())
    if (filled.length) body.branches = filled
    const res = await apiFetch<{ data: { id: number } }>('/api/v1/admin/nutmor/clinics', {
      method: 'POST',
      body,
    })
    await navigateTo(`/clinics/${res.data.id}`)
  }
  catch (e: any) {
    const msg = e?.data?.message
    const errs = e?.data?.errors
    err.value = msg || (errs ? JSON.stringify(errs) : 'บันทึกไม่สำเร็จ')
  }
  finally {
    saving.value = false
  }
}
</script>

<style scoped>
.title { margin: 0 0 1rem; font-size: 1.5rem; }
.err { color: #b91c1c; margin-bottom: 0.75rem; }
.card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.25rem;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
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
.row2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}
.fieldset {
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  padding: 0.75rem;
}
.branch-row {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  align-items: center;
}
.btn-ghost {
  background: transparent;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 0.35rem 0.5rem;
  border-radius: 6px;
  cursor: pointer;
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
.btn-secondary {
  background: #fff;
  border: 1px solid #cbd5e1;
  padding: 0.55rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  text-decoration: none;
  color: inherit;
  display: inline-block;
  cursor: pointer;
}
.actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  margin-top: 0.5rem;
}
@media (max-width: 640px) {
  .row2 { grid-template-columns: 1fr; }
  .branch-row { grid-template-columns: 1fr; }
}
</style>
