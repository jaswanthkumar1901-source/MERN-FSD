const Request = require("../model/requestSchema");
const { isObjectIdOrHexString } = require("mongoose");
const { reject } = require("../middleware/errorMiddleware");
const fields = ["loanType", "amount", "tenureMonths", "purpose"];
const visible = { isDeleted: { $ne: true } };
function populate(query) {
  return query
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
}
function values(body) {
  const data = {};
  for (const key of fields) {
    if (!Object.hasOwn(body, key)) continue;
    const type = ["amount", "tenureMonths"].includes(key) ? "number" : "string";
    if (typeof body[key] !== type)
      reject(400, "Validation failed", ["Invalid " + key]);
    data[key] = body[key];
  }
  return data;
}
exports.create = (user, body) =>
  Request.create({ ...values(body), user: user.id });
exports.list = (user) =>
  populate(
    Request.find({
      ...visible,
      ...(user.role === "ADMIN"
        ? { status: { $ne: "DRAFT" } }
        : { user: user.id }),
    }).sort({ createdAt: -1 }),
  );
async function lookup(user, id, action) {
  if (!isObjectIdOrHexString(id)) reject(400, "Invalid request id");
  const record = await Request.findOne({ _id: id, ...visible });
  if (!record || (user.role === "ADMIN" && record.status === "DRAFT"))
    reject(404, "Request not found");
  if (!record.user.equals(user._id)) {
    if (!action && user.role !== "ADMIN")
      reject(403, "Access denied: you can only access your own requests");
    if (action && action !== "decide")
      reject(
        403,
        "Access denied: only the owner can edit, submit, cancel or discard this request",
      );
  }
  return record;
}
exports.read = async (user, id) =>
  (await lookup(user, id)).populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);
const rules = {
  edit: ["DRAFT", "edited"],
  submit: ["DRAFT", "submitted"],
  discard: ["DRAFT", "discarded"],
  cancel: ["PENDING", "cancelled"],
  decide: ["PENDING", "approved or rejected"],
};
function changes(action, body, user) {
  switch (action) {
    case "edit": {
      const keys = Object.keys(body);
      if (!keys.length) reject(400, "No fields provided to update");
      if (keys.some((k) => !fields.includes(k)))
        reject(
          400,
          "Only loanType, amount, tenureMonths and purpose can be edited",
        );
      return values(body);
    }
    case "submit":
      return { status: "PENDING", submittedAt: new Date() };
    case "discard":
      return { isDeleted: true, deletedAt: new Date() };
    case "cancel":
      return { status: "CANCELLED" };
    case "decide": {
      const { status, remarks = "" } = body;
      if (!["APPROVED", "REJECTED"].includes(status))
        reject(400, "Status must be APPROVED or REJECTED");
      if (typeof remarks !== "string")
        reject(400, "Validation failed", ["Invalid remarks"]);
      if (status === "REJECTED" && !remarks.trim())
        reject(400, "Remarks are required when rejecting a request");
      return {
        status,
        remarks: remarks.trim(),
        reviewedBy: user.id,
        reviewedAt: new Date(),
      };
    }
  }
}
exports.change = async (user, id, action, body) => {
  const record = await lookup(user, id, action);
  const [status, verb] = rules[action];
  const conflict = "Only " + status + " requests can be " + verb;
  if (record.status !== status) reject(409, conflict);
  const patch = changes(action, body, user);
  const updated = await Request.findOneAndUpdate(
    { _id: id, ...visible, status },
    { $set: patch },
    { returnDocument: "after", runValidators: true },
  );
  if (!updated) {
    await lookup(user, id, action);
    reject(409, conflict);
  }
  return updated;
};
