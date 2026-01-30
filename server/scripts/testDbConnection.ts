// Test PostgreSQL connection script

import { Pool } from 'pg';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env' });

const testConnection = async () => {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'postgre',
    user: process.env.DB_USER || 'postgre',
    password: process.env.DB_PASSWORD || 'ekta',
  };

  console.log('Attempting to connect with:');
  console.log(`Host: ${config.host}`);
  console.log(`Port: ${config.port}`);
  console.log(`Database: ${config.database}`);
  console.log(`User: ${config.user}`);
  console.log(`Password: ${config.password ? '***' : '(not set)'}`);
  console.log('');

  const pool = new Pool(config);

  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as current_time, version() as pg_version');
    
    console.log('✅ Connection successful!');
    console.log(`Current time: ${result.rows[0].current_time}`);
    console.log(`PostgreSQL version: ${result.rows[0].pg_version.split(',')[0]}`);
    
    client.release();
    await pool.end();
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Connection failed!');
    console.error(`Error code: ${error.code}`);
    console.error(`Error message: ${error.message}`);
    
    if (error.code === '28P01') {
      console.error('\n💡 Authentication failed. Possible issues:');
      console.error('   1. User "postgre" does not exist');
      console.error('   2. Password is incorrect');
      console.error('   3. User does not have login privileges');
      console.error('\n   Try running these commands in psql as postgres user:');
      console.error('   CREATE USER postgre WITH PASSWORD \'ekta\';');
      console.error('   ALTER USER postgre WITH LOGIN;');
    } else if (error.code === '3D000') {
      console.error('\n💡 Database does not exist.');
      console.error('   Try running: CREATE DATABASE postgre;');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Connection refused. Possible issues:');
      console.error('   1. PostgreSQL server is not running');
      console.error('   2. Wrong host or port');
      console.error('   3. Firewall blocking connection');
    }
    
    await pool.end();
    process.exit(1);
  }
};

testConnection();


