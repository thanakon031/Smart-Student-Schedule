const url = 'https://tpacnmaboxhyluvituxu.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwYWNubWFib3hoeWx1dml0dXh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwNzA0MDksImV4cCI6MjExMzY0NjQwOX0.By8JVzADzYEhR0z0CEM1Dv80Gbh6pL4jKUeKNB5uDjM';

import { createClient } from
'https://esm.sh/@supabase/supabase-js@2';

const db = createClient(url, key);

async function connectDatabase() {
    const { data, error } = await db.auth.getSession();

    if (error) throw error;

    if (!data.session) {
        const { error } = await db.auth.signInAnonymously();
        if (error) throw error;
    }

    console.log("เชื่อมต่อ Supabase สำเร็จ");
}

// ดึงข้อมูลรายวิชา
async function loadCourses() {
    const { data, error } = await db
        .from('courses')
        .select('*')
        .order('starts');

    if (error) throw error;

    console.table(data);
    return data;
}

// เพิ่มการบ้าน
async function addHomework(courseId, title) {
    const { data, error } = await db
        .from('homework')
        .insert({
            course_id: courseId,
            title: title
        })
        .select();

    if (error) throw error;
    return data;
}

// อัปเดตสถานะการบ้าน
async function updateHomework(id, done) {
    const { data, error } = await db
        .from('homework')
        .update({ done: done })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

// บันทึกการเช็กชื่อ
async function checkIn(courseId) {
    const { data, error } = await db
        .from('checkins')
        .insert({
            course_id: courseId
        })
        .select();

    if (error) throw error;
    return data;
}

window.addHomework = addHomework;
window.updateHomework = updateHomework;
window.checkIn = checkIn;
window.loadCourses = loadCourses;

connectDatabase()
    .then(loadCourses)
    .then(async (courses) => {

        // ระบบการบ้าน
        if (document.getElementById("course-select")) {
            await setupHomework(courses);
        }

        // ระบบเช็กชื่อ
        const btn = document.getElementById("save-checkin-btn");

        if (btn) {

            btn.disabled = false;

            btn.addEventListener("click", async () => {

                btn.disabled = true;
                btn.textContent = "กำลังบันทึก...";

                try {

                    await checkIn(1);

                    window.location.href = "checkin-success.html";

                } catch (error) {

                    if (error.code === "23505") {

                        alert("คุณเช็กชื่อวิชานี้วันนี้แล้ว");

                    } else {

                        alert("บันทึกไม่สำเร็จ: " + error.message);

                    }

                    btn.disabled = false;
                    btn.textContent = "ยืนยันเช็กชื่อ";

                }

            });

        }

    })
    .catch(error => {

        console.error(error);
        alert("เกิดข้อผิดพลาด: " + error.message);

    });
    
    // ระบบจัดการการบ้าน

async function setupHomework(courses) {

    const select = document.getElementById("course-select");
    const input = document.getElementById("homework-title");
    const addBtn = document.getElementById("add-homework-btn");

    if (!select) return;

    // แสดงรายวิชาจาก Supabase
    courses.forEach(course => {
        const option = document.createElement("option");
        option.value = course.id;
        option.textContent = course.name;
        select.appendChild(option);
    });

    // อ่านข้อมูลการบ้าน
    async function showHomework() {

        const { data, error } = await db
            .from("homework")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        const pending = document.getElementById("pending-list");
        const done = document.getElementById("done-list");

        pending.innerHTML = "";
        done.innerHTML = "";

        let completed = 0;

        data.forEach(item => {

            const course = courses.find(
                c => c.id === item.course_id
            );

            const card = document.createElement("button");

            card.type = "button";

            card.style.cssText = `
                display:block;
                width:100%;
                text-align:left;
                background:#ffffff;
                border:1px solid #eeeef8;
                border-radius:16px;
                padding:16px;
                margin-bottom:12px;
                box-shadow:0 3px 10px #00000006;
                font:inherit;
                cursor:pointer;
                box-sizing:border-box;
                overflow-wrap:anywhere;
            `;

            const subject = document.createElement("div");

            subject.textContent =
                course ? course.name : "ไม่ระบุวิชา";

            subject.style.cssText =
                "color:#6366f1;font-size:13px;";

            const title = document.createElement("div");

            title.textContent = item.title;

            title.style.cssText = `
                font-size:16px;
                font-weight:600;
                color:#1e293b;
                margin:6px 0;
            `;

            const status = document.createElement("div");

            status.style.fontSize = "13px";

            if (item.done) {

                completed++;

                status.textContent = "✓ เสร็จแล้ว";
                status.style.color = "#059669";

            } else {

                status.textContent = "รอส่ง";
                status.style.color = "#d97706";

            }

            card.append(subject, title, status);

            // อัปเดตสถานะการบ้าน
            if (item.owner_id) {

                card.onclick = async () => {

                    card.disabled = true;

                    try {

                        await updateHomework(
                            item.id,
                            !item.done
                        );

                        await showHomework();

                    } catch (error) {

                        alert(error.message);
                        card.disabled = false;

                    }
                };

            } else {

                status.textContent += " • ข้อมูลตัวอย่าง";
                card.disabled = true;
                card.style.cursor = "default";

            }

            if (item.done) {
                done.appendChild(card);
            } else {
                pending.appendChild(card);
            }

        });

        // อัปเดตจำนวนงาน
        document.querySelector(".header-pill")
            .textContent = `ทั้งหมด ${data.length}`;

        document.getElementById("pending-count")
            .textContent =
            `รอส่ง ${data.length - completed} งาน`;

        document.getElementById("done-count")
            .textContent =
            `เสร็จแล้ว ${completed} งาน`;

        document.getElementById("hw-progress-text")
            .textContent =
            `เสร็จแล้ว ${completed} จาก ${data.length} งาน`;

        const percent = data.length
            ? (completed / data.length) * 100
            : 0;

        document.getElementById("hw-progress-bar")
            .style.width = percent + "%";

    }

    // เพิ่มการบ้านใหม่
    addBtn.onclick = async () => {

        if (!select.value || !input.value.trim()) {

            alert("กรุณาเลือกรายวิชาและกรอกชื่อการบ้าน");
            return;

        }

        addBtn.disabled = true;

        try {

            await addHomework(
                Number(select.value),
                input.value.trim()
            );

            input.value = "";

            await showHomework();

            alert("เพิ่มการบ้านสำเร็จ");

        } catch (error) {

            alert(error.message);

        } finally {

            addBtn.disabled = false;

        }

    };

    await showHomework();

    addBtn.disabled = false;

}