<template>
  <div>
    <h1 class="title">แดชบอร์ด</h1>
    <p class="lead">จัดการคลินิก แพทย์ และผู้ใช้ระบบ OneHealth</p>
    <div class="tiles">
      <NuxtLink to="/clinics" class="tile">
        <span class="tile-h">คลินิก</span>
        <span class="tile-d">เพิ่ม แก้ไข สาขา และข้อมูลแสดงผล</span>
      </NuxtLink>
      <NuxtLink to="/doctors" class="tile">
        <span class="tile-h">แพทย์</span>
        <span class="tile-d">เชื่อมสาขา คะแนน และรีวิว</span>
      </NuxtLink>
      <NuxtLink to="/users" class="tile">
        <span class="tile-h">ผู้ใช้</span>
        <span class="tile-d">รายชื่อผู้ใช้ OneHealth</span>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.title {
  margin: 0 0 0.35rem;
  font-size: 1.5rem;
}
.lead {
  margin: 0 0 1.25rem;
  color: #64748b;
}
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}
.tile {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.1rem;
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
}
.tile:hover {
  border-color: #93c5fd;
}
.tile-h {
  font-weight: 700;
  color: #1e3a8a;
}
.tile-d {
  font-size: 0.85rem;
  color: #64748b;
}
</style>
