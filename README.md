# ZENYA DOWNLOAD

เว็บรวมเกม แอป และซอฟต์แวร์สำหรับ Android, Windows และ iOS สร้างด้วย HTML, CSS และ JavaScript แบบ Static ใช้งานกับ GitHub Pages ได้

## ฟีเจอร์
- ค้นหาและกรองตามแพลตฟอร์ม / หมวดหมู่
- เรียงรายการ แสดงรายละเอียด เวอร์ชัน และขนาดไฟล์
- รายการโปรดด้วย LocalStorage
- เครื่องมือจัดการรายการในเบราว์เซอร์ (เพิ่ม / แก้ไข / ลบ)
- Import / Export `apps.json`
- Responsive สำหรับมือถือและเดสก์ท็อป
- ลิงก์ดาวน์โหลดภายนอกและลิงก์ไฟล์ที่ผู้ดูแลมีสิทธิ์เผยแพร่

## ติดตั้งบน GitHub Pages
1. สร้าง Repository ใหม่ เช่น `zenya-download`
2. อัปโหลดไฟล์และโฟลเดอร์ทั้งหมด โดยให้ `index.html` อยู่ที่ root
3. เปิด Repository > **Settings** > **Pages**
4. ใน **Build and deployment** เลือก **Deploy from a branch**
5. เลือก Branch `main` และ Folder `/ (root)` แล้วกด Save
6. รอ GitHub สร้างเว็บไซต์ แล้วเปิด URL ที่ GitHub Pages แสดงให้

## เพิ่ม / แก้ไขรายการ
1. เปิดเว็บไซต์ แล้วกดไอคอน ⚙
2. กรอกข้อมูลแล้วกดบันทึก รายการจะถูกเก็บใน LocalStorage ของเบราว์เซอร์นั้น
3. กด **Export apps.json**
4. นำไฟล์ที่ Export ได้ไปแทน `data/apps.json` ใน Repository
5. Commit การเปลี่ยนแปลง แล้วรอ Pages deploy ใหม่

> เครื่องมือจัดการนี้เป็นตัวแก้ไขข้อมูลฝั่งผู้ใช้ ไม่ใช่ระบบ Admin ออนไลน์ ข้อมูล LocalStorage จะไม่ซิงก์ข้ามอุปกรณ์หรือผู้ใช้

## รูปแบบข้อมูล
ไฟล์ `data/apps.json` เป็น JSON Array ตัวอย่าง:

```json
[
  {
    "id": "example-app",
    "name": "Example App",
    "platform": "Android",
    "category": "แอป",
    "version": "1.0.0",
    "size": "25 MB",
    "description": "รายละเอียดแอป",
    "image": "https://example.com/image.png",
    "url": "https://example.com/download",
    "featured": true,
    "updated": "2026-12-13"
  }
]
```

ค่าที่รองรับ:
- `platform`: `Android`, `Windows`, `iOS`
- `category`: `เกม`, `แอป`, `เครื่องมือ`
- `image`: URL รูปภาพ HTTPS หรือเว้นว่าง
- `url`: URL HTTPS ไปยังหน้าแอปหรือแหล่งดาวน์โหลดที่ได้รับอนุญาต

## ข้อจำกัดและความปลอดภัย
- GitHub Pages เป็น Static Hosting ไม่มีฐานข้อมูลหรือ Backend ในตัว
- ระบบ Admin ในชุดนี้จัดการข้อมูลใน LocalStorage แล้ว Export เป็น JSON เพื่ออัปเดต Repository
- ไม่ควรเก็บไฟล์เกมหรือโปรแกรมขนาดใหญ่ไว้ใน Git repository; ใช้แหล่งดาวน์โหลดภายนอกที่ได้รับอนุญาต
- อย่าเผยแพร่ไฟล์ละเมิดลิขสิทธิ์ ไฟล์ APK ที่ดัดแปลงโดยไม่ทราบที่มา หรือไฟล์อันตราย
- สำหรับ iOS เว็บนี้ทำหน้าที่เชื่อมไปยัง App Store หรือเว็บไซต์ผู้พัฒนา ไม่สามารถติดตั้งแอป iOS โดยตรงจากหน้าเว็บทั่วไปได้
- ก่อนเปิดให้คนอื่นใช้จริง ควรตรวจสอบทุก URL และข้อมูลเวอร์ชันด้วยตนเอง

## ทดสอบในเครื่อง
แนะนำเปิดผ่าน Local Server (เช่น VS Code Live Server) เพราะ `fetch()` โหลด `data/apps.json` อาจถูกบล็อกเมื่อเปิด `index.html` ด้วย `file://` โดยตรง
