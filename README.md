# Access-Time Analytics Dashboard

Interactive Next.js dashboard สำหรับวิเคราะห์งานติดตั้งและบริการจาก Google Sheets แบบใกล้เคียง real-time

## Architecture

```mermaid
flowchart LR
  A[Published Google Sheets CSV] --> B[Next.js API /api/dashboard]
  B --> C[CSV parser + column alias mapping]
  C --> D[Normalized JSON]
  D --> E[React dashboard]
  E --> F[Filters, summaries, charts, alerts, table]
  E -->|Auto refresh 60s| B
```

API Route ทำหน้าที่เป็น server-side proxy เพื่อจัดการ CORS, UTF-8, error handling และ cache ช่วงสั้น จากนั้น client จะ refresh ทุก 60 วินาทีและมีปุ่ม refresh manual

## Included analytics

- Summary งานติดตั้ง, Onsite, ยกเลิก/เลื่อน, จำนวนเครื่อง และจำนวนประตู
- Data Quality Cards สำหรับ RefNo, ช่าง, พื้นที่, สินค้า, จำนวนเครื่อง/ประตู และหมายเหตุ
- Technician Workload และ drill-down งานรายช่าง
- Division Comparison ระหว่างทีม
- Top Customers พร้อมสัดส่วนลูกค้าใหม่/เก่า
- Geographic Workload ตามพื้นที่
- Repeat RefNo Tracking
- กราฟสถานะ สินค้า และแนวโน้มรายเดือน
- ตารางค้นหา กรอง เรียงลำดับ และแบ่งหน้า

## Project structure

```text
app/api/dashboard/route.ts  Google Sheets proxy API
app/page.tsx                Main route
components/                 Dashboard UI modules
hooks/use-dashboard-data.ts Auto refresh and request state
lib/data.ts                 CSV parsing and flexible column mapping
lib/analytics.ts            Summary and chart calculations
lib/types.ts                Shared TypeScript contracts
```

## Google Sheets setup

ระบบนี้ใช้ Public CSV และไม่ต้องใช้ API key:

1. เปิด Google Sheets > File > Share > Publish to web
2. เลือก sheet ที่ต้องการและรูปแบบ `Comma-separated values (.csv)`
3. วาง URL ที่ได้ใน `GOOGLE_SHEET_CSV_URL`
4. หากชื่อคอลัมน์ต่างจากเดิม ให้เพิ่ม alias ใน `lib/data.ts`

ข้อมูลที่ publish จะเข้าถึงได้แบบสาธารณะ จึงไม่ควรมีข้อมูลลับหรือข้อมูลส่วนบุคคลที่ไม่ควรเปิดเผย

## Environment

```bash
copy .env.example .env.local
```

ตั้งค่า:

```env
GOOGLE_SHEET_CSV_URL=https://docs.google.com/...&output=csv
NEXT_PUBLIC_REFRESH_INTERVAL=60000
```

## Run locally

```bash
npm install
npm run dev
```

เปิด `http://localhost:3000`

## Deploy to Vercel

1. Push โปรเจกต์ขึ้น GitHub
2. Import repository ใน Vercel
3. เพิ่ม `GOOGLE_SHEET_CSV_URL` และ `NEXT_PUBLIC_REFRESH_INTERVAL` ใน Project Settings > Environment Variables
4. Deploy ด้วยค่า default ของ Next.js

## Extension ideas

- Google Login / Microsoft Entra ID และ role permission
- Export Excel/PDF ตามตัวกรองปัจจุบัน
- LINE Messaging API แจ้งเตือนงานที่ต้องติดตาม
- เพิ่มฐานข้อมูลสำหรับ audit log และข้อมูลย้อนหลัง
- URL-backed filters และ saved views สำหรับแต่ละทีม
