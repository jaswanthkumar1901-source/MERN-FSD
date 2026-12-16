require("dotenv").config({ quiet: true });
const express = require("express");
const cookies = require("cookie-parser");
const connect = require("./config/db");
const app = express();
app.use(express.json(), cookies());
app.get("/health", (req, res) =>
  res.json({
    success: true,
    message: "Server is running",
    data: { status: "OK" },
  }),
);
app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/requests", require("./routes/requestRoute"));
app.use((req, res) =>
  res.status(404).json({ success: false, message: "Route not found" }),
);
app.use(require("./middleware/errorMiddleware"));
async function start() {
  if (!process.env.JWT_SECRET) throw Error("Missing JWT_SECRET");
  await connect();
  const server = app.listen(process.env.PORT || 5000, () =>
    console.log("Listening on port", server.address().port),
  );
  server.on("error", (err) => {
    console.error(err.code);
    process.exit(1);
  });
}
start().catch((err) => {
  console.error(
    "Startup failed",
    err.name,
    err.code || "Check database and environment settings",
  );
  process.exit(1);
});
