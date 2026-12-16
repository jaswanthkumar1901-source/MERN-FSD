module.exports = function errorMiddleware(err, req, res, next) {
  function fail(status, message, errors) {
    return res.status(status).json({ success: false, message, errors });
  }
  if (err.code === 11000) return fail(409, "Email already exists");
  if (err.name === "ValidationError")
    return fail(
      400,
      "Validation failed",
      Object.values(err.errors).map((e) =>
        e.path === "password"
          ? "Password must have 8 characters, uppercase, lowercase and a symbol"
          : e.message,
      ),
    );
  if (err.name === "TokenExpiredError")
    return fail(401, "Token expired, please login again");
  if (err.name === "JsonWebTokenError") return fail(401, "Invalid token");
  if (err.type === "entity.parse.failed") return fail(400, "Invalid JSON");
  if (err.status >= 400 && err.status < 500)
    return fail(err.status, err.message, err.errors);
  return fail(500, "Internal server error");
};
module.exports.reject = function reject(status, message, errors) {
  throw Object.assign(new Error(message), { status, errors });
};
