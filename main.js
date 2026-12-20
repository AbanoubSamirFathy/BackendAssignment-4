const express = require("express");
const bootstrap = require("./bootstrap");
const app = express();

app.use(express.json());

bootstrap(app)
  .then(() => {
    app.listen(3000, () => {
      console.log("Server running on port 3000");
    });
  })
  .catch(console.error);