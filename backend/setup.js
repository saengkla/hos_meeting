/**
 * setup.js — รันครั้งเดียวเพื่อ:
 * 1. สร้างไฟล์ .env จาก .env.example (ถ้ายังไม่มี)
 * 2. ทดสอบ DB connection
 * 3. สร้างโฟลเดอร์ uploads
 *
 * วิธีใช้: node setup.js
 */
require('dotenv').config();
const fs   = require('fs');
const path = require('path');

console.log('\n🏥  Hospital Meeting System — Setup\n' + '─'.repeat(40));

// 1. สร้าง .env
const envPath  = path.join(__dirname, '.env');
const exPath   = path.join(__dirname, '.env.example');
if (!fs.existsSync(envPath)) {
  fs.copyFileSync(exPath, envPath);
  console.log('✅  สร้างไฟล์ .env แล้ว (กรุณาแก้ไข DB_PASSWORD)');
} else {
  console.log('ℹ️   .env มีอยู่แล้ว');
}

// 2. สร้าง uploads
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅  สร้างโฟลเดอร์ uploads แล้ว');
} else {
  console.log('ℹ️   uploads มีอยู่แล้ว');
}

// 3. ทดสอบ DB
async function testDB() {
  try {
    const mysql = require('mysql2/promise');
    const conn  = await mysql.createConnection({
      host:     process.env.DB_HOST     || 'localhost',
      port:     process.env.DB_PORT     || 3306,
      user:     process.env.DB_USER     || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME     || 'sirindhorn_meeting',
    });
    const [[row]] = await conn.query('SELECT 1+1 AS result');
    await conn.end();
    console.log('✅  เชื่อมต่อ MySQL สำเร็จ');
    console.log('\n🚀  พร้อมรัน: npm start\n');
  } catch (err) {
    console.error('❌  เชื่อมต่อ MySQL ล้มเหลว:', err.message);
    console.log('\n👉  แก้ไข .env แล้วรัน node setup.js ใหม่\n');
    process.exit(1);
  }
}

testDB();
