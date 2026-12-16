const service = require("../service/authServices");
const sign = require("../utils/generateToken");
const options = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
exports.register = async (req, res) => {
  const data = await service.register(req.body || {});
  res
    .status(201)
    .json({ success: true, message: "User registered successfully", data });
};
exports.login = async (req, res) => {
  const data = await service.login(req.body || {});
  res.cookie("token", sign(data.id), { ...options, maxAge: 86400000 });
  res.json({ success: true, message: "Login successful", data });
};
exports.me = (req, res) =>
  res.json({
    success: true,
    message: "Profile fetched successfully",
    data: req.user,
  });
exports.logout = (req, res) => {
  res.clearCookie("token", options);
  res.json({ success: true, message: "Logged out successfully", data: null });
};
