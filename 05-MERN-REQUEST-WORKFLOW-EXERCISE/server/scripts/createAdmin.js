require("dotenv").config({ quiet: true });
const connect = require("../config/db");
const User = require("../model/userSchema");
const bcrypt = require("bcryptjs");

async function seed() {
  if (!process.env.MONGO_URI) throw Error("Missing MONGO_URI");
  await connect();
  const admins = await User.find({ role: "ADMIN" }).select("+password").limit(2);
  const {
    ADMIN_NAME: name,
    ADMIN_EMAIL: email,
    ADMIN_AGE: age,
    ADMIN_PASSWORD: password,
  } = process.env;
  if (process.argv.includes("--update")) {
    if (admins.length !== 1) {
      console.error("Update requires exactly one existing admin.");
      process.exitCode = 1;
      return;
    }
    if (!email?.trim() || !password) throw Error("Missing credentials");
    const admin = admins[0];
    const samePassword = await bcrypt.compare(password, admin.password);
    if (samePassword && admin.email === email.trim().toLowerCase()) {
      console.log("Admin email and password already match .env");
      return;
    }
    admin.email = email;
    if (!samePassword) admin.password = password;
    await admin.save();
    console.log("Admin email and password updated successfully");
    return;
  }
  if (admins.length) return console.log("Admin already exists");
  if (!name || !email || !age || !password) throw Error("Missing admin fields");
  await User.create({ name, email, age, password, role: "ADMIN" });
  console.log("Admin created successfully");
}
seed()
  .catch((err) => {
    if (err.code === 11000) {
      console.error("Email already exists");
    } else if (err.name === "ValidationError") {
      for (const field of Object.keys(err.errors)) {
        console.error(field === "password"
          ? "ADMIN_PASSWORD needs 8+ characters with uppercase, lowercase and a symbol."
          : "Invalid admin field: " + field);
      }
    } else if (err.message === "Missing credentials") {
      console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env.");
    } else if (err.message === "Missing admin fields") {
      console.error("Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_AGE and ADMIN_PASSWORD.");
    } else if (err.message === "Missing MONGO_URI") {
      console.error("Set MONGO_URI in server/.env.");
    } else {
      console.error("Admin operation failed:", err.name, err.code || err.cause?.code || "");
      if (err.code === 18 || err.code === 8000) {
        console.error("Check the Atlas database credentials in MONGO_URI.");
      } else if (err.name.includes("ServerSelection")) {
        console.error("Check connectivity and Atlas network access for your IP.");
      }
    }
    process.exitCode = 1;
  })
  .finally(() => require("mongoose").disconnect());
