const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
require('dotenv').config({ path: '.env' });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'code',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'ekta',
});

async function seed() {
  try {
    const adminPassword = 'Admin@123';
    const studentPassword = 'Student@123';

    const adminHash = await bcrypt.hash(adminPassword, 10);
    const studentHash = await bcrypt.hash(studentPassword, 10);

    // 1. Setup Admin User
    const adminCheck = await pool.query(
      "SELECT id FROM users.users_credentials WHERE username = 'admin' OR email = 'admin@gmail.com'"
    );

    let adminId;
    if (adminCheck.rows.length > 0) {
      adminId = adminCheck.rows[0].id;
      await pool.query(
        `UPDATE users.users_credentials 
         SET username = 'admin', email = 'admin@gmail.com', password_hash = $1, failed_login_attempts = 0, account_locked_until = NULL 
         WHERE id = $2`,
        [adminHash, adminId]
      );
      await pool.query(
        `UPDATE users.users_account_info 
         SET account_type = 'admin', email_verified = true, account_status = 'active' 
         WHERE user_id = $1`,
        [adminId]
      );
      console.log('✅ Admin account updated successfully.');
    } else {
      const insertCreds = await pool.query(
        `INSERT INTO users.users_credentials (username, email, password_hash, failed_login_attempts) 
         VALUES ('admin', 'admin@gmail.com', $1, 0) RETURNING id`,
        [adminHash]
      );
      adminId = insertCreds.rows[0].id;
      await pool.query(
        `INSERT INTO users.users_account_info (user_id, account_type, email_verified, account_status, display_name) 
         VALUES ($1, 'admin', true, 'active', 'Admin User')`,
        [adminId]
      );
      console.log('✅ Admin account created successfully.');
    }

    // 2. Setup Student User
    const studentCheck = await pool.query(
      "SELECT id FROM users.users_credentials WHERE username = 'student' OR email = 'student@gmail.com'"
    );

    let studentId;
    if (studentCheck.rows.length > 0) {
      studentId = studentCheck.rows[0].id;
      await pool.query(
        `UPDATE users.users_credentials 
         SET username = 'student', email = 'student@gmail.com', password_hash = $1, failed_login_attempts = 0, account_locked_until = NULL 
         WHERE id = $2`,
        [studentHash, studentId]
      );
      await pool.query(
        `UPDATE users.users_account_info 
         SET account_type = 'student', email_verified = true, account_status = 'active' 
         WHERE user_id = $1`,
        [studentId]
      );
      console.log('✅ Student account updated successfully.');
    } else {
      const insertCreds = await pool.query(
        `INSERT INTO users.users_credentials (username, email, password_hash, failed_login_attempts) 
         VALUES ('student', 'student@gmail.com', $1, 0) RETURNING id`,
        [studentHash]
      );
      studentId = insertCreds.rows[0].id;
      await pool.query(
        `INSERT INTO users.users_account_info (user_id, account_type, email_verified, account_status, display_name) 
         VALUES ($1, 'student', true, 'active', 'Student User')`,
        [studentId]
      );
      console.log('✅ Student account created successfully.');
    }

    console.log('\n=============================================');
    console.log('📋 CREATED / VERIFIED CREDENTIALS:');
    console.log('---------------------------------------------');
    console.log('👑 ADMIN ACCOUNT:');
    console.log('   Username : admin');
    console.log('   Email    : admin@gmail.com');
    console.log('   Password : ' + adminPassword);
    console.log('   Login URL: /admin/login');
    console.log('---------------------------------------------');
    console.log('🎓 STUDENT ACCOUNT:');
    console.log('   Username : student');
    console.log('   Email    : student@gmail.com');
    console.log('   Password : ' + studentPassword);
    console.log('   Login URL: /users/login');
    console.log('=============================================\n');

    pool.end();
  } catch (error) {
    console.error('❌ Error seeding credentials:', error);
    pool.end();
    process.exit(1);
  }
}

seed();
