// 1. ข้อมูลตารางเรียนตัวอย่างแยกตามวัน (วันที่ 14 - 20 ธ.ค. 2569)
const scheduleData = {
  14: {
    label: "จันทร์ 14 ธันวาคม 2569",
    classes: [
      { start: "09:00", end: "11:00", name: "การพัฒนาโปรแกรมเบื้องต้น", room: "ห้องคอม 301" },
      { start: "13:00", end: "15:00", name: "การตลาดดิจิทัล", room: "ห้องเรียน 2 - 202" }
    ]
  },
  15: {
    label: "อังคาร 15 ธันวาคม 2569",
    classes: [
      { start: "09:00", end: "10:30", name: "กราฟิกสำหรับธุรกิจดิจิทัล", room: "ห้องคอม 303" },
      { start: "10:30", end: "12:00", name: "ระบบฐานข้อมูล", room: "ห้องคอม 304" },
      { break: "พักกลางวัน (12:00 - 13:00)" },
      { start: "13:00", end: "15:00", name: "โครงงานเทคโนโลยีธุรกิจดิจิทัล", room: "ห้องปฏิบัติการ 305" }
    ]
  },
  16: {
    label: "พุธ 16 ธันวาคม 2569",
    classes: [
      { start: "09:00", end: "11:00", name: "พาณิชย์อิเล็กทรอนิกส์", room: "ห้องคอม 302" },
      { start: "13:00", end: "14:30", name: "ธุรกิจดิจิทัล", room: "ห้องเรียน 2 - 204" }
    ]
  },
  17: {
    label: "พฤหัสบดี 17 ธันวาคม 2569",
    classes: [
      { start: "09:00", end: "10:30", name: "การออกแบบเว็บไซต์", room: "ห้องคอม 302", active: true },
      { start: "10:30", end: "12:00", name: "ระบบฐานข้อมูล", room: "ห้องคอม 304" },
      { break: "พักกลางวัน (12:00 - 13:00)" },
      { start: "13:00", end: "14:30", name: "ธุรกิจดิจิทัล", room: "ห้องเรียน 2 - 204" },
      { start: "14:30", end: "16:00", name: "ภาษาอังกฤษเพื่ออาชีพ", room: "ห้องเรียน 1 - 105" }
    ]
  },
  18: {
    label: "ศุกร์ 18 ธันวาคม 2569",
    classes: [
      { start: "09:00", end: "12:00", name: "ปฏิบัติการออกแบบเว็บไซต์", room: "ห้องคอม 302" },
      { start: "13:00", end: "15:00", name: "กิจกรรมองค์การวิชาชีพ", room: "หอประชุม" }
    ]
  },
  19: { label: "เสาร์ 19 ธันวาคม 2569", classes: [] },
  20: { label: "อาทิตย์ 20 ธันวาคม 2569", classes: [] }
};

function renderSchedule(dayNum) {
  const container = document.getElementById("schedule-list");
  const countLabel = document.getElementById("class-count");
  const dateLabel = document.getElementById("schedule-date");
  if (!container) return;

  const data = scheduleData[dayNum];
  const realClasses = data.classes.filter(item => !item.break);

  dateLabel.textContent = data.label;
  countLabel.textContent = realClasses.length > 0 ? `วันนี้มี ${realClasses.length} คาบ` : "ไม่มีตารางเรียนวันนี้";

  if (realClasses.length === 0) {
    container.innerHTML = `<div class="class-card" style="justify-content:center; color:#64748B;">วันหยุดสุดสัปดาห์ พักผ่อนหรือทบทวนบทเรียนได้เต็มที่</div>`;
    return;
  }

  container.innerHTML = data.classes.map(item => {
    if (item.break) {
      return `<div class="break-bar">${item.break}</div>`;
    }
    return `
      <div class="class-card">
        <div class="time-col">
          <span>${item.start}</span>
          <span class="end-time">${item.end}</span>
        </div>
        <div class="time-divider ${item.active ? '' : 'muted'}"></div>
        <div class="class-info">
          <div class="class-name">${item.name}</div>
          <div class="class-room">${item.room}</div>
        </div>
        ${item.active ? `<a href="checkin.html" class="btn-pill-sm">เช็กชื่อ</a>` : ''}
      </div>
    `;
  }).join("");
}

// ทำงานอัตโนมัติในหน้าตารางเรียน
document.querySelectorAll(".day-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".day-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderSchedule(Number(btn.dataset.day));
  });
});

if (document.getElementById("schedule-list")) {
  renderSchedule(17);
}

// 2. หน้าเช็กชื่อ: แสดงเวลาปัจจุบัน และบันทึกเวลาเมื่อกดยืนยัน
function getCurrentTimeThai() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

const confirmBtn = document.getElementById("confirm-checkin-btn");
if (confirmBtn) {
  confirmBtn.addEventListener("click", () => {
    localStorage.setItem("lastCheckinTime", getCurrentTimeThai());
    window.location.href = "checkin-success.html";
  });
}

const savedTimeEl = document.getElementById("checked-in-time");
if (savedTimeEl) {
  const saved = localStorage.getItem("lastCheckinTime");
  savedTimeEl.textContent = (saved || "09:01") + " น.";
}

// 3. หน้าการบ้าน: กดสลับสถานะ รอส่ง <-> เสร็จแล้ว พร้อมอัปเดตแถบความคืบหน้า
const homeworkItems = [
  { id: 1, subject: "การออกแบบเว็บไซต์", title: "ออกแบบหน้าเข้าสู่ระบบ", due: "กำหนดส่ง 18:00 น.", badge: "ส่งวันนี้", badgeClass: "badge-orange", done: false },
  { id: 2, subject: "ระบบฐานข้อมูล", title: "เขียนคำสั่ง SQL เบื้องต้น", due: "18 ธ.ค. • 16:00 น.", badge: "พรุ่งนี้", badgeClass: "badge-purple", done: false },
  { id: 3, subject: "ธุรกิจดิจิทัล", title: "สรุปโมเดลธุรกิจ", due: "ส่งเมื่อ 16 ธ.ค. • 14:30 น.", badge: "ส่งแล้ว", badgeClass: "badge-green", done: true }
];

function renderHomework() {
  const pendingWrap = document.getElementById("pending-list");
  const doneWrap = document.getElementById("done-list");
  if (!pendingWrap || !doneWrap) return;

  const pending = homeworkItems.filter(h => !h.done);
  const done = homeworkItems.filter(h => h.done);
  const percent = Math.round((done.length / homeworkItems.length) * 100);

  document.getElementById("hw-progress-text").textContent = `เสร็จแล้ว ${done.length} จาก ${homeworkItems.length} งาน`;
  document.getElementById("hw-progress-bar").style.width = `${percent}%`;
  document.getElementById("pending-count").textContent = `รอส่ง ${pending.length} งาน`;
  document.getElementById("done-count").textContent = `เสร็จแล้ว ${done.length} งาน`;

  const makeCard = item => `
    <div class="hw-card ${item.done ? 'done' : ''}" onclick="toggleHomework(${item.id})">
      <div class="hw-top">
        <span class="hw-subject">${item.subject}</span>
        <span class="badge ${item.done ? 'badge-green' : item.badgeClass}">
          ${item.done ? 'ส่งแล้ว' : item.badge}
        </span>
      </div>
      <div class="hw-title">${item.title}</div>
      <div class="hw-due">${item.due}</div>
    </div>
  `;

  pendingWrap.innerHTML = pending.length ? pending.map(makeCard).join("") : `<p style="font-size:13px; color:#64748B; margin-bottom:16px;">ไม่มีงานค้างส่งแล้ว เยี่ยมมาก!</p>`;
  doneWrap.innerHTML = done.length ? done.map(makeCard).join("") : `<p style="font-size:13px; color:#64748B;">ยังไม่มีงานที่เสร็จ</p>`;
}

window.toggleHomework = function (id) {
  const item = homeworkItems.find(h => h.id === id);
  if (item) {
    item.done = !item.done;
    renderHomework();
  }
};

if (document.getElementById("pending-list")) {
  renderHomework();
}