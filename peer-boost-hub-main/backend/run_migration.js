// import { Pool } from 'pg';
// import fs from 'fs';
// import dotenv from 'dotenv';

// dotenv.config({ path: './backend/.env' }); // make sure path is correct

// const pool = new Pool({
//   host: process.env.PGHOST,
//   port: process.env.PGPORT,
//   database: process.env.PGDATABASE,
//   user: process.env.PGUSER,
//   password: process.env.PGPASSWORD,
// });

// async function runMigration() {
//   try {
//     console.log("Using DB connection:", {
//       host: process.env.PGHOST,
//       port: process.env.PGPORT,
//       database: process.env.PGDATABASE,
//       user: process.env.PGUSER,
//       password: process.env.PGPASSWORD ? "*****" : "MISSING"
//     });

//     const sql = fs.readFileSync('./backend/migrations/001_create_tables.sql', 'utf8');
//     await pool.query(sql);
//     console.log('Migration completed successfully');
//   } catch (error) {
//     console.error('Migration failed:', error);
//   } finally {
//     await pool.end();
//   }
// }

// runMigration();



import { Pool } from 'pg';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config(); // ✅ Load .env from current directory

const pool = new Pool({
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});

async function runMigration() {
  try {
    console.log("Using DB connection:", {
      host: process.env.PGHOST,
      port: process.env.PGPORT,
      database: process.env.PGDATABASE,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD ? "*****" : "MISSING"
    });

    const migrationFiles = [
      './migrations/001_create_tables.sql',
      './migrations/002_add_email_password.sql',
      './migrations/003_make_file_url_nullable.sql',
      './migrations/004_add_branch_to_notes.sql',
      './migrations/005_insert_badges.sql'
    ];

    for (const file of migrationFiles) {
      console.log(`Running migration: ${file}`);
      const sql = fs.readFileSync(file, 'utf8');
      await pool.query(sql);
    }

    console.log('✅ All migrations completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await pool.end();
  }
}

runMigration();
