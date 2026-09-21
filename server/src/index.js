import "dotenv/config";
import { loadConfig } from "./config.js";
import { connectDb, disconnectDb } from "./db.js";
import { createApp } from "./app.js";
import { createMailer } from "./utils/mailer.js";

const config = loadConfig();

try {
  await connectDb(config.mongoUri);
} catch (err) {
  console.error(
    "Could not connect to MongoDB. Check MONGODB_URI, the database user's password, and that your IP " +
      "is allowed under Network Access in Atlas.\n" + err.message
  );
  process.exit(1);
}

const app = createApp(config, { mailer: createMailer(config) });
const server = app.listen(config.port, () => {
  console.log(`API listening on port ${config.port}`);
});

const shutdown = () => server.close(() => disconnectDb().then(() => process.exit(0)));
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
