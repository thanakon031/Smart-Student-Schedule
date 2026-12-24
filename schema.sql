-- Smart Student Schedule
-- ระบบตารางเรียน เช็กชื่อ และจัดการการบ้าน

BEGIN;

-- ตารางที่ 1 ข้อมูลรายวิชา
CREATE TABLE public.courses (
    id INT PRIMARY KEY,
    name TEXT NOT NULL,
    room TEXT NOT NULL,
    starts TIME NOT NULL
);

-- ตารางที่ 2 ข้อมูลการบ้าน
CREATE TABLE public.homework (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,
    course_id INT NOT NULL
        REFERENCES public.courses(id),
    title TEXT NOT NULL
        CHECK(length(trim(title)) BETWEEN 1 AND 100),
    done BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ตารางที่ 3 ข้อมูลการเช็กชื่อ
CREATE TABLE public.checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,
    course_id INT NOT NULL
        REFERENCES public.courses(id),
    checked_at TIMESTAMPTZ DEFAULT now(),
    school_day DATE NOT NULL DEFAULT
        ((now() AT TIME ZONE 'Asia/Bangkok')::date),
    UNIQUE(owner_id, course_id, school_day)
);

-- ข้อมูลตัวอย่างรายวิชา
INSERT INTO public.courses VALUES
(1,'การออกแบบเว็บไซต์','คอม 302','09:00'),
(2,'ระบบฐานข้อมูล','คอม 304','10:30'),
(3,'ธุรกิจดิจิทัล','2-204','13:00'),
(4,'ภาษาอังกฤษ','2-201','14:30');

-- ข้อมูลตัวอย่างการบ้าน
INSERT INTO public.homework(owner_id,course_id,title)
VALUES
(NULL,1,'ออกแบบหน้าเข้าสู่ระบบ'),
(NULL,2,'สร้างตารางสินค้า'),
(NULL,3,'เขียนแผนธุรกิจ'),
(NULL,4,'ฝึกแนะนำตัว');

-- ข้อมูลตัวอย่างการเช็กชื่อ
INSERT INTO public.checkins(owner_id,course_id)
VALUES
(NULL,1),
(NULL,2),
(NULL,3),
(NULL,4);

-- เปิดระบบรักษาความปลอดภัย RLS
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkins ENABLE ROW LEVEL SECURITY;

-- กำหนดสิทธิ์การเข้าถึงข้อมูล
REVOKE ALL ON public.courses,
public.homework,public.checkins
FROM public,anon,authenticated;

GRANT SELECT ON public.courses,
public.homework,public.checkins
TO authenticated;

GRANT INSERT(course_id,title),UPDATE(done)
ON public.homework TO authenticated;

GRANT INSERT(course_id)
ON public.checkins TO authenticated;

-- อ่านข้อมูลรายวิชา
CREATE POLICY courses_read
ON public.courses
FOR SELECT TO authenticated
USING (true);

-- อ่านข้อมูลการบ้าน
CREATE POLICY homework_read
ON public.homework
FOR SELECT TO authenticated
USING (owner_id IS NULL OR owner_id=auth.uid());

-- เพิ่มข้อมูลการบ้าน
CREATE POLICY homework_create
ON public.homework
FOR INSERT TO authenticated
WITH CHECK (owner_id=auth.uid());

-- อัปเดตสถานะการบ้าน
CREATE POLICY homework_update
ON public.homework
FOR UPDATE TO authenticated
USING (owner_id=auth.uid())
WITH CHECK (owner_id=auth.uid());

-- อ่านข้อมูลการเช็กชื่อของตนเอง
CREATE POLICY checkins_read
ON public.checkins
FOR SELECT TO authenticated
USING (owner_id=auth.uid());

-- บันทึกการเช็กชื่อ
CREATE POLICY checkins_create
ON public.checkins
FOR INSERT TO authenticated
WITH CHECK (owner_id=auth.uid());

COMMIT;
