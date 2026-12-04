import app from "./app";
import config from "./config/env";

const main = () => {
  app.listen(config.port, () => {
    console.log(`This server is running on ${config.port} port.`);
  });
};
main();
