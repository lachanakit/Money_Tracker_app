# Money Tracker App

แอปบันทึกรายรับ-รายจ่ายส่วนตัว พร้อมแนบรูปสลิป สร้างด้วย Next.js (App Router) + TypeScript (Strict) + Tailwind CSS v4 + Supabase

## 1. Stack

- Next.js 15 (App Router) + React 19 + TypeScript strict mode
- Tailwind CSS v4 (CSS-first config ผ่าน `app/globals.css`, ไม่มี `tailwind.config.js`)
- Supabase: Auth (Email/Password + Google OAuth), Postgres Database, Storage
- `@supabase/ssr` สำหรับเชื่อมต่อ Server/Client/Middleware
- Lucide Icons, ฟอนต์ Kanit (next/font/google)
- Theme: พื้นหลังดำ ตัวหนังสือ/ปุ่มโทนสีชมพู

## 2. วิธีติดตั้งและรันโปรเจกต์

โฟลเดอร์นี้ถูกสร้างไฟล์ครบแล้ว (`package.json`, source code ทั้งหมด) เพียงติดตั้ง dependencies แล้วรันได้เลย:

```bash
cd money-tracker-app
npm install
npm run dev
```

จากนั้นเปิด `http://localhost:3000`

> หากต้องการสร้างโปรเจกต์แบบนี้ใหม่ตั้งแต่ต้นด้วยตัวเอง คำสั่งเริ่มต้นคือ:
>
> ```bash
> npx create-next-app@latest money-tracker-app --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*"
> cd money-tracker-app
> npm install @supabase/ssr @supabase/supabase-js lucide-react
> ```

## 3. ตั้งค่า Environment Variables

ไฟล์ `.env.local` ถูกสร้างไว้แล้วพร้อมค่าที่คุณให้มา:

```
NEXT_PUBLIC_SUPABASE_URL=https://jwtflljcyspqxxwlxjnh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

หากเปลี่ยนโปรเจกต์ Supabase ในอนาคต ให้นำ URL และ anon key ใหม่จาก Supabase Dashboard > Project Settings > API มาแทนที่ไฟล์นี้ แล้ว restart `npm run dev`

## 4. ตั้งค่า Database (Supabase SQL Editor)

1. เปิด Supabase Dashboard ของโปรเจกต์คุณ > เมนู **SQL Editor** > **New query**
2. Copy โค้ดทั้งหมดจากไฟล์ `supabase/schema.sql` (อยู่ในโฟลเดอร์นี้) ไปวาง แล้วกด **Run**

สิ่งที่สคริปต์นี้จะสร้างให้อัตโนมัติ:

- ตาราง `profiles` และ `transactions` พร้อม Row Level Security (RLS) — ผู้ใช้เห็นและแก้ไขได้เฉพาะข้อมูลของตัวเองเท่านั้น
- Trigger `on_auth_user_created`: เมื่อมีผู้ใช้ใหม่ลงทะเบียนผ่าน Supabase Auth (ทั้ง Email/Password และ Google) ระบบจะสร้างแถวใน `profiles` ให้อัตโนมัติ
- Trigger อัปเดต `updated_at` ของ `transactions` ให้อัตโนมัติเมื่อมีการแก้ไข
- Storage bucket ชื่อ `receipts` (private) พร้อม Policy ที่จำกัดให้ผู้ใช้เข้าถึงได้เฉพาะไฟล์ในโฟลเดอร์ `{user_id}/...` ของตัวเองเท่านั้น

## 5. ตั้งค่า Google OAuth

1. ไปที่ Supabase Dashboard > **Authentication** > **Providers** > เปิดใช้งาน **Google**
2. สร้าง OAuth Client ID ที่ [Google Cloud Console](https://console.cloud.google.com/apis/credentials) (ประเภท Web application)
3. เพิ่ม Authorized redirect URI เป็น URL ที่ Supabase ให้ไว้ในหน้า Google provider (รูปแบบ `https://<project-ref>.supabase.co/auth/v1/callback`)
4. นำ Client ID และ Client Secret จาก Google มาใส่ในหน้า Google provider ของ Supabase แล้วกด Save
5. ในหน้า **Authentication > URL Configuration** ให้เพิ่ม `http://localhost:3000/auth/callback` และ URL ของโดเมนจริงตอน deploy ลงใน **Redirect URLs**

## 6. โครงสร้างโปรเจกต์

```
app/
  globals.css                          Tailwind v4 theme (สีชมพู/ดำ) + ฟอนต์ Kanit
  layout.tsx                           Root layout
  page.tsx                             Landing page (public)
  (auth)/login/page.tsx                เข้าสู่ระบบ (Email/Password + Google)
  (auth)/register/page.tsx             ลงทะเบียน (Email/Password + Google)
  auth/callback/route.ts               รับ OAuth code / ยืนยันอีเมล แล้วสร้าง session
  api/auth/signout/route.ts            ออกจากระบบ
  dashboard/layout.tsx                 Protected layout: ดึง profile + Navbar
  dashboard/page.tsx                   สรุปยอดรายรับ-รายจ่าย + รายการล่าสุด
  dashboard/transactions/page.tsx      รายการทั้งหมด (list + delete + preview สลิป)
  dashboard/transactions/new/page.tsx  ฟอร์มเพิ่มรายการใหม่
  dashboard/transactions/[id]/edit/page.tsx   ฟอร์มแก้ไขรายการ
components/
  Navbar.tsx                           เมนูบน + ปุ่มออกจากระบบ
  TransactionForm.tsx                  ฟอร์ม create/edit + อัปโหลดสลิป
  TransactionList.tsx                  รายการ + ลบ + ดูรูปสลิปแบบ signed URL
utils/supabase/
  client.ts                            Supabase client สำหรับ Client Component
  server.ts                            Supabase client สำหรับ Server Component/Route Handler
  middleware.ts                        Refresh session + ป้องกันเส้นทาง /dashboard
middleware.ts                          Root middleware เรียกใช้ utils/supabase/middleware.ts
types/index.ts                        Interface ทั้งหมด + mapper สำหรับ Explicit Data Mapping
supabase/schema.sql                   SQL schema, RLS, Triggers, Storage policies
```

## 7. Production Edge Cases ที่ควรระวัง

- **Race condition ตอนสมัครสมาชิก**: Trigger `on_auth_user_created` รันแบบ asynchronous เล็กน้อยหลัง insert เข้า `auth.users` หากมีการ query `profiles` ทันทีหลัง signUp อาจยังไม่พบแถว — โค้ดในโปรเจกต์นี้ (dashboard layout) มี fallback สร้างข้อมูล profile จาก `auth.users` ไว้ให้แสดงผลได้ก่อนเสมอ
- **Session หมดอายุระหว่างใช้งานฟอร์ม**: ฟอร์มบันทึก/แก้ไขรายการเช็ค `getSession()` ก่อน submit เสมอ และ redirect ไปหน้า login หากไม่พบ session ป้องกันการเขียนข้อมูลด้วย user_id ที่ผิด
- **ไฟล์สลิปกำพร้า (orphaned files)**: เมื่อลบหรือแก้ไขรายการ ระบบลบไฟล์เดิมใน Storage ควบคู่กับการลบ/แก้ไขแถวในฐานข้อมูลเสมอ เพื่อไม่ให้มีไฟล์เก่าตกค้างและกินพื้นที่ Storage
- **Signed URL หมดอายุ**: bucket `receipts` เป็น private และสร้างเป็น Signed URL อายุ 1 ชั่วโมงต่อการโหลดหน้า หากผู้ใช้เปิดหน้าทิ้งไว้นานเกิน 1 ชั่วโมง รูปอาจโหลดไม่ขึ้น ต้อง refresh หน้าใหม่
- **การจำกัดขนาด/ประเภทไฟล์สลิป**: ควรบังคับทั้งฝั่ง Client (ตรวจใน `TransactionForm.tsx`) และฝั่ง Storage bucket (`file_size_limit`, `allowed_mime_types` ใน SQL) เพื่อป้องกันการอัปโหลดไฟล์ขนาดใหญ่หรือชนิดที่เป็นอันตราย
- **RLS ต้องครอบทุกตารางและทุก Storage bucket**: หากเพิ่มตารางหรือ bucket ใหม่ในอนาคต ต้องเปิด RLS และเขียน Policy ให้ครบ (select/insert/update/delete) ไม่เช่นนั้นข้อมูลของผู้ใช้คนอื่นอาจรั่วไหล
- **ตัวเลขทางการเงิน**: ใช้ชนิด `numeric(12,2)` ใน Postgres และตรวจสอบ `amount > 0` ด้วย `check constraint` เพื่อป้องกันค่าติดลบหรือทศนิยมคลาดเคลื่อนจาก floating point
- **Timezone ของวันที่ทำรายการ**: ใช้ชนิด `date` (ไม่มี timezone) สำหรับ `transaction_date` เพื่อให้วันที่ที่ผู้ใช้เลือกตรงกับที่บันทึกจริง ไม่เลื่อนไปคนละวันเพราะ timezone
