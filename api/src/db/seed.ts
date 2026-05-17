import { hash } from 'bcryptjs';

export async function seed(db: D1Database) {
  const password_hash = await hash('admin123', 10);
  const now = new Date().toISOString();

  await db.prepare(
    'INSERT OR IGNORE INTO users (email, password_hash, role, name, created_at) VALUES (?, ?, ?, ?, ?)'
  ).bind('admin@example.com', password_hash, 'admin', '管理员', now).run();

  await db.prepare(
    'INSERT OR IGNORE INTO categories (name, slug, description, created_at) VALUES (?, ?, ?, ?)'
  ).bind('标准件', 'standard-parts', '螺栓、螺母、垫圈等标准紧固件', now).run();

  console.log('Seed complete: admin@example.com / admin123');
}
