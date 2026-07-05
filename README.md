# 🏥 Hospital Sirindhorn Meeting Agenda System

ระบบวาระการประชุม โรงพยาบาลสิรินธร  
Stack: React + TypeScript + Tailwind CSS | Node.js + Express | MySQL

---

## 📁 โครงสร้างโปรเจกต์

```
hospital-meeting/
├── backend/                    # Node.js + Express API
│   ├── server.js               ← Entry point
│   ├── schema.sql              ← SQL สร้างฐานข้อมูล (รันก่อน)
│   ├── .env.example            ← Template environment variables
│   ├── package.json
│   ├── config/
│   │   └── db.js               ← MySQL connection pool
│   ├── middleware/
│   │   ├── auth.js             ← ตรวจสอบ JWT token
│   │   ├── role.js             ← ตรวจสอบสิทธิ์ (admin/secretary/user)
│   │   └── upload.js           ← Multer file upload
│   ├── controllers/
│   │   ├── authController.js   ← login, register, profile
│   │   ├── userController.js   ← CRUD users (admin)
│   │   ├── meetingsController.js
│   │   ├── agendasController.js
│   │   ├── documentsController.js
│   │   ├── participantsController.js
│   │   ├── minutesController.js
│   │   └── actionItemsController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── meetings.js         ← รวม agendas/participants/minutes/action-items
│   │   ├── agendas.js
│   │   ├── participants.js
│   │   ├── minutes.js
│   │   └── actionItems.js
│   ├── validators/
│   │   └── index.js            ← express-validator rules
│   └── uploads/                ← ไฟล์แนบ (สร้างอัตโนมัติ)
│
└── frontend/                   # React + TypeScript + Tailwind
    ├── public/
    │   └── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── tsconfig.json
    └── src/
        ├── index.tsx           ← Entry point
        ├── index.css           ← Tailwind + global styles
        ├── App.tsx             ← Router + protected routes
        ├── api/
        │   ├── axios.ts        ← Axios instance + JWT interceptor
        │   └── services.ts     ← API call functions ทั้งหมด
        ├── hooks/
        │   └── useAuth.tsx     ← AuthContext + useAuth hook
        ├── types/
        │   └── index.ts        ← TypeScript interfaces
        ├── utils/
        │   └── helpers.ts      ← Format functions
        ├── components/
        │   ├── common/
        │   │   └── ProtectedRoute.tsx
        │   └── layout/
        │       └── Layout.tsx  ← Sidebar + topbar
        └── pages/
            ├── Login.tsx
            ├── Dashboard.tsx
            ├── MeetingList.tsx
            ├── MeetingForm.tsx    ← Create & Edit
            ├── MeetingDetail.tsx  ← วาระ + ผู้เข้าร่วม + actions
            ├── Minutes.tsx        ← รายงานการประชุม
            ├── ActionItems.tsx
            └── AdminUsers.tsx
```

---

## 🚀 วิธีติดตั้งและรันในเครื่อง (Local Development)

### ขั้นตอนที่ 1 — เตรียม MySQL

```bash
# เข้า MySQL
mysql -u root -p

# รัน schema สร้างฐานข้อมูลและตาราง
source /path/to/hospital-meeting/backend/schema.sql
```

### ขั้นตอนที่ 2 — ตั้งค่า Backend

```bash
cd hospital-meeting/backend

# ติดตั้ง dependencies
npm install

# คัดลอกและแก้ไข .env
cp .env.example .env
nano .env   # แก้ไข DB_PASSWORD และ JWT_SECRET

# รัน development server
npm run dev
# หรือ
npm start

# API จะรันที่ http://localhost:5000
```

### ขั้นตอนที่ 3 — ตั้งค่า Frontend

```bash
cd hospital-meeting/frontend

# ติดตั้ง dependencies
npm install

# รัน development server
npm start

# เปิดที่ http://localhost:3000
```

---

## 🌐 วิธี Deploy ขึ้น Production Server (VPS / Cloud)

### ตัวเลือกที่แนะนำ: Ubuntu VPS + Nginx + PM2

### 1. เตรียม Server (Ubuntu 22.04)

```bash
# อัปเดต system
sudo apt update && sudo apt upgrade -y

# ติดตั้ง Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# ติดตั้ง MySQL
sudo apt install -y mysql-server
sudo mysql_secure_installation

# ติดตั้ง Nginx
sudo apt install -y nginx

# ติดตั้ง PM2 (process manager)
sudo npm install -g pm2
```

### 2. ตั้งค่า MySQL

```bash
sudo mysql -u root -p

-- สร้าง user สำหรับ app
CREATE USER 'hospitalapp'@'localhost' IDENTIFIED BY 'StrongPassword123!';
GRANT ALL PRIVILEGES ON sirindhorn_meeting.* TO 'hospitalapp'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# รัน schema
mysql -u hospitalapp -p sirindhorn_meeting < /var/www/hospital-meeting/backend/schema.sql
```

### 3. Upload โค้ดขึ้น Server

```bash
# วิธีที่ 1: ใช้ scp
scp -r hospital-meeting/ user@your-server-ip:/var/www/

# วิธีที่ 2: ใช้ git
ssh user@your-server-ip
cd /var/www
git clone https://github.com/yourrepo/hospital-meeting.git
```

### 4. Build Frontend

```bash
cd /var/www/hospital-meeting/frontend

# ติดตั้ง dependencies
npm install

# สร้าง production build
npm run build

# ผลลัพธ์อยู่ที่ frontend/build/
```

### 5. ตั้งค่า Backend environment

```bash
cd /var/www/hospital-meeting/backend
npm install --production

# สร้าง .env สำหรับ production
cat > .env << EOF
PORT=5000
CLIENT_URL=https://yourdomain.com
DB_HOST=localhost
DB_PORT=3306
DB_USER=hospitalapp
DB_PASSWORD=StrongPassword123!
DB_NAME=sirindhorn_meeting
JWT_SECRET=YourSuperLongRandomSecretKey64CharsMinimum_ChangeThisNow!
JWT_EXPIRE=7d
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
EOF

chmod 600 .env
```

### 6. รัน Backend ด้วย PM2

```bash
cd /var/www/hospital-meeting/backend

# สร้าง PM2 config
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'hospital-meeting-api',
    script: 'server.js',
    cwd: '/var/www/hospital-meeting/backend',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '512M',
    env: { NODE_ENV: 'production' }
  }]
};
EOF

# เริ่ม process
pm2 start ecosystem.config.js
pm2 save
pm2 startup    # ให้ copy คำสั่งที่แสดง แล้วรัน
```

### 7. ตั้งค่า Nginx

```bash
sudo nano /etc/nginx/sites-available/hospital-meeting

# วาง config ด้านล่าง:
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Serve React frontend (static build)
    root /var/www/hospital-meeting/frontend/build;
    index index.html;

    # React SPA — redirect ทุก route กลับ index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API calls ไป Backend
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }

    # Serve uploaded files
    location /uploads/ {
        alias /var/www/hospital-meeting/backend/uploads/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Limit upload size (10MB)
    client_max_body_size 10M;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/hospital-meeting /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 8. ติดตั้ง SSL (HTTPS) ด้วย Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
# กด Enter ตามขั้นตอน แล้ว Certbot จะ config Nginx ให้อัตโนมัติ

# ตั้ง auto-renew
sudo systemctl enable certbot.timer
```

### 9. ตรวจสอบว่าทุกอย่างรัน

```bash
pm2 status                          # Backend status
sudo systemctl status nginx         # Nginx status
sudo journalctl -u nginx -f         # Nginx logs
pm2 logs hospital-meeting-api       # Backend logs
```

---

## ☁️ Deploy บน Railway (ง่ายที่สุด — ฟรี tier)

### Backend

```bash
# ติดตั้ง Railway CLI
npm install -g @railway/cli
railway login

cd hospital-meeting/backend
railway init
railway add mysql     # เพิ่ม MySQL plugin

# ตั้งค่า environment variables ใน Railway dashboard
# แล้ว deploy
railway up
```

### Frontend

```bash
# ใช้ Vercel สำหรับ Frontend
npm install -g vercel
cd hospital-meeting/frontend

# แก้ไข .env.production
echo "REACT_APP_API_URL=https://your-railway-backend.up.railway.app/api" > .env.production

vercel --prod
```

---

## 🐳 Deploy ด้วย Docker Compose (สำหรับ DevOps)

```yaml
# docker-compose.yml (วางไว้ที่ root ของโปรเจกต์)
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: sirindhorn_meeting
      MYSQL_USER: hospitalapp
      MYSQL_PASSWORD: apppassword
    volumes:
      - mysql_data:/var/lib/mysql
      - ./backend/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    ports:
      - "3306:3306"

  backend:
    build: ./backend
    depends_on:
      - mysql
    environment:
      DB_HOST: mysql
      DB_USER: hospitalapp
      DB_PASSWORD: apppassword
      DB_NAME: sirindhorn_meeting
      JWT_SECRET: your-secret-key-here
      CLIENT_URL: http://localhost:3000
    ports:
      - "5000:5000"
    volumes:
      - ./backend/uploads:/app/uploads

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  mysql_data:
```

```dockerfile
# backend/Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
RUN mkdir -p uploads
EXPOSE 5000
CMD ["node", "server.js"]
```

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
# รันด้วย Docker Compose
docker-compose up -d
```

---

## 🔑 บัญชีผู้ใช้ทดสอบ (Default)

| รหัส     | รหัสผ่าน   | บทบาท |
|----------|------------|-------|
| ADMIN001 | Admin@1234 | Admin |

> ⚠️ **เปลี่ยนรหัสผ่านทันทีหลัง deploy**

---

## 🔌 API Endpoints สรุป

| Method | Endpoint | สิทธิ์ | คำอธิบาย |
|--------|----------|--------|----------|
| POST | `/api/auth/login` | Public | เข้าสู่ระบบ |
| POST | `/api/auth/register` | Public | ลงทะเบียน |
| GET | `/api/auth/profile` | All | ดูโปรไฟล์ |
| GET | `/api/meetings` | All | รายการประชุม |
| POST | `/api/meetings` | Admin/Sec | สร้างประชุม |
| GET | `/api/meetings/:id` | All | ดูรายละเอียด |
| PUT | `/api/meetings/:id` | Admin/Sec | แก้ไขประชุม |
| DELETE | `/api/meetings/:id` | Admin | ลบประชุม |
| GET | `/api/meetings/:id/agendas` | All | รายการวาระ |
| POST | `/api/meetings/:id/agendas` | Admin/Sec | เพิ่มวาระ |
| GET | `/api/meetings/:id/participants` | All | ผู้เข้าร่วม |
| POST | `/api/meetings/:id/participants` | Admin/Sec | เชิญผู้เข้าร่วม |
| PATCH | `/api/meetings/:id/participants/respond` | All | ยืนยัน/ปฏิเสธ |
| GET | `/api/meetings/:id/minutes` | All | รายงานประชุม |
| POST | `/api/meetings/:id/minutes` | Admin/Sec | สร้างรายงาน |
| PUT | `/api/meetings/:id/minutes` | Admin/Sec | แก้ไขรายงาน |
| PATCH | `/api/meetings/:id/minutes/approve` | Admin/Sec | อนุมัติรายงาน |
| GET | `/api/action-items` | All | Action Items |
| POST | `/api/meetings/:id/action-items` | Admin/Sec | เพิ่ม Action Item |
| PATCH | `/api/action-items/:id/status` | All | อัปเดตสถานะ |
| GET | `/api/users` | Admin | รายชื่อผู้ใช้ |
| POST | `/api/users` | Admin | สร้างผู้ใช้ |
