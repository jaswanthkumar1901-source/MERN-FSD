const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const { reject } = require("./errorMiddleware");
exports.protect = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) reject(401, "Not authorized, please login");
  const { id } = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(id);
  if (!req.user) reject(401, "User no longer exists");
  next();
};
exports.role = (required) => (req, res, next) => {
  if (req.user.role !== required)
    reject(403, "Access denied: " + required + " role required");
  next();
};
