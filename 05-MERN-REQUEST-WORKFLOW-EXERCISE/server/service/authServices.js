const User = require("../model/userSchema");
const bcrypt = require("bcryptjs");
const { reject } = require("../middleware/errorMiddleware");
exports.register = ({ name, email, password, age }) =>
  User.create({ name, email, password, age });
exports.login = async ({ email, password }) => {
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  )
    reject(400, "Email and password are required");
  const account = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select("+password");
  if (!account) reject(404, "User not found with this email");
  if (!(await bcrypt.compare(password, account.password)))
    reject(401, "Incorrect password");
  return account;
};
