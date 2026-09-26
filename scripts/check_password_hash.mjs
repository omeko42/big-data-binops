import { runQuery } from '../query_helper.mjs';
import bcrypt from 'bcrypt';

async function main() {
    const res = await runQuery(`
        SELECT id, name, username, email, email_polri, password
        FROM auth_users 
        WHERE id = 1
    `);
    const user = res.rows[0];
    console.log("User:", user.id, user.name, user.email_polri, user.username);
    const hash = user.password;
    console.log("Hash length:", hash ? hash.length : 0);
    const match = await bcrypt.compare('Bareskrim2026', hash);
    console.log("Password 'Bareskrim2026' match:", match);
    const matchLower = await bcrypt.compare('bareskrim2026', hash);
    console.log("Password 'bareskrim2026' match:", matchLower);
}

main().catch(console.error);
