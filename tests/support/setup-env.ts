import "dotenv/config";

// Integration tests always run against the dedicated test database.
if (process.env.DATABASE_URL_TEST) {
  process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;
}
