import db from './db/index.js';

async function checkProfiles() {
  try {
    console.log('Checking profiles in database...');

    // Select all profiles
    const result = await db.query('SELECT id, full_name, email FROM profiles');
    console.log('Current profiles:');
    result.rows.forEach(row => {
      console.log(`- ID: ${row.id}, Name: ${row.full_name}, Email: ${row.email}`);
    });

    // Check specific email
    const email = 'khushi12@gmail.com';
    const existing = await db.query('SELECT * FROM profiles WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      console.log(`\nEmail '${email}' already exists. Deleting it for clean test...`);
      await db.query('DELETE FROM profiles WHERE email = $1', [email]);
      console.log('Deleted successfully.');
    } else {
      console.log(`\nEmail '${email}' does not exist in the database.`);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

checkProfiles();
