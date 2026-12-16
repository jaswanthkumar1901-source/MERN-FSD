require("dotenv").config({ quiet: true });
const connect = require("../config/db");
const User = require("../model/userSchema");
async function seed() {
  await connect();
  if (await User.exists({ role: "ADMIN" }))
    return console.log("Admin already exists");
  const {
    ADMIN_NAME: name,
    ADMIN_EMAIL: email,
    ADMIN_AGE: age,
    ADMIN_PASSWORD: password,
  } = process.env;
  if (!name || !email || !age || !password) throw Error("Missing admin fields");
  await User.create({ name, email, age, password, role: "ADMIN" });
  console.log("Admin created successfully");
}
seed()
  .catch((err) => {
    console.error(
      err.code === 11000
        ? "Email already exists"
        : "Check admin fields and database settings",
    );
    process.exitCode = 1;
  })
  .finally(() => require("mongoose").disconnect());
