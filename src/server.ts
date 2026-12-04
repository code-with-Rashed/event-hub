import app from "./app";
import config from "./config/env";
import { initDb } from "./config/db";

const main = () => {
  initDb();
  app.listen(config.port, () => {
    console.log(`This server is running on ${config.port} port.`);
  });
};
main();
