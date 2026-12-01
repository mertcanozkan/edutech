/**
 * Create (or promote) an administrator account.
 *   npm run create-admin -- admin@example.com "a-long-secure-password"
 */
import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/lib/auth/password";

async function main() {
  const [emailArg, password] = process.argv.slice(2);
  if (!emailArg || !password || password.length < 12) {
    console.error('Usage: npm run create-admin -- <email> "<password (12+ chars)>"');
    process.exit(1);
  }
  const email = emailArg.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    create: { email, passwordHash, role: "ADMIN" },
    update: { passwordHash, role: "ADMIN" },
  });
  console.info(`Administrator ready: ${user.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
