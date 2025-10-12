import { pool } from '../src/config/db.js';
import { v4 as uuidv4 } from 'uuid';
import { addDays, subMonths } from 'date-fns';
import bcrypt from 'bcryptjs';

const breeds = ['Local', 'Sindhi', 'Brahman'];

function randomChoice<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('begin');
    // admin user
    const adminId = uuidv4();
    const hash = await bcrypt.hash('password123', 10);
    await client.query(`insert into users(id, email, password_hash, role) values ($1,$2,$3,$4) on conflict (email) do nothing`, [adminId, 'admin@cattle.care', hash, 'admin']);

    // If cows already exist, skip seeding domain data to avoid duplicates
    const existing = await client.query('select count(*) from cows');
    const already = Number(existing.rows[0].count) > 0;
    const cowIds: string[] = [];
    if (!already) {
    for (let i = 1; i <= 30; i++) {
      const id = uuidv4();
      cowIds.push(id);
      const tag = `C${String(i).padStart(3, '0')}`;
      const breed = randomChoice(breeds);
      const sex = Math.random() < 0.5 ? 'M' : 'F';
      const dob = new Date(); dob.setFullYear(dob.getFullYear() - randomInt(1, 8));
      const purchaseDate = subMonths(new Date(), randomInt(1, 8));
      const purchasePrice = randomInt(400, 1200);
      const currentWeight = randomInt(200, 650);
      const status = 'active';
      const location = `Pen ${randomInt(1,5)}`;
      await client.query(
        `insert into cows (id, tag_number, name, breed, sex, dob, purchase_date, purchase_price, current_weight, location, status, notes)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [id, tag, `Cow ${i}`, breed, sex, dob, purchaseDate, purchasePrice, currentWeight, location, status, null]
      );
      // weight logs
      for (let w = 5; w >= 1; w--) {
        const wid = uuidv4();
        const date = addDays(subMonths(new Date(), w), randomInt(0, 25));
        const weight = currentWeight - randomInt(0, 50) + w * 2;
        await client.query(`insert into weight_logs(id, cow_id, date, weight) values ($1,$2,$3,$4)`, [wid, id, date, weight]);
      }
    }

    // expenses last 6 months
    const categories = ['feed','transport','vet','labor','other'] as const;
    if (!already) {
      for (let m = 6; m >= 0; m--) {
        for (let e = 0; e < 5; e++) {
          const id = uuidv4();
          const date = addDays(subMonths(new Date(), m), randomInt(0, 25));
          const amount = randomInt(20, 300);
          const category = randomChoice(categories);
          const description = `${category} expense`;
          const related = Math.random() < 0.4 ? randomChoice(cowIds) : null;
          await client.query(`insert into expenses(id, date, amount, category, description, related_cow_id) values ($1,$2,$3,$4,$5,$6)`, [id, date, amount, category, description, related]);
        }
      }
    }

    // transactions
    if (!already) {
      for (let t = 0; t < 10; t++) {
        const id = uuidv4();
        const cow = randomChoice(cowIds);
        const type = Math.random() < 0.3 ? 'sale' : 'purchase';
        const date = addDays(subMonths(new Date(), randomInt(0, 6)), randomInt(0, 25));
        const price = randomInt(500, 1500);
        const counterparty = type === 'sale' ? 'Local Buyer' : 'Supplier';
        const method = 'cash';
        await client.query(`insert into transactions(id, cow_id, type, date, counterparty, price, payment_method) values ($1,$2,$3,$4,$5,$6,$7)`, [id, cow, type, date, counterparty, price, method]);
        if (type === 'sale') {
          await client.query(`update cows set status='sold' where id=$1`, [cow]);
        }
      }
    }

    // medicines master and logs
    const meds = [
      { name: 'FMD Vaccine', description: 'Foot-and-mouth disease', default_dose: '5ml', frequency_days: 180 },
      { name: 'Dewormer', description: 'Anti-parasitic', default_dose: '10ml', frequency_days: 90 }
    ];
    const medIds: string[] = [];
    for (const m of meds) {
      const id = uuidv4();
      medIds.push(id);
      await client.query(`insert into medicines(id,name,description,default_dose,frequency_days) values ($1,$2,$3,$4,$5)`, [id, m.name, m.description, m.default_dose, m.frequency_days]);
    }

    if (!already) {
      for (const cow of cowIds.slice(0, 20)) {
        for (const mid of medIds) {
          const id = uuidv4();
          const date = addDays(subMonths(new Date(), randomInt(1, 5)), randomInt(0, 25));
          const nextDue = addDays(date, 90);
          await client.query(`insert into medicine_logs(id,cow_id,medicine_id,dose,date_administered,administered_by,next_due_date) values ($1,$2,$3,$4,$5,$6,$7)`, [id, cow, mid, 'standard', date, 'Vet', nextDue]);
        }
      }
    }

    await client.query('commit');
  } catch (e) {
    await client.query('rollback');
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(err => { console.error(err); process.exit(1); });
