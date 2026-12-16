const service = require("../service/requestServices");
exports.create = async (req, res) => {
  const data = await service.create(req.user, req.body || {});
  res
    .status(201)
    .json({ success: true, message: "Draft created successfully", data });
};
exports.list = async (req, res) => {
  const data = await service.list(req.user);
  res.json({
    success: true,
    message: "Requests fetched successfully",
    count: data.length,
    data,
  });
};
exports.read = async (req, res) => {
  const data = await service.read(req.user, req.params.id);
  res.json({ success: true, message: "Request fetched successfully", data });
};
const messages = {
  edit: "Draft updated successfully",
  submit: "Request submitted successfully",
  discard: "Draft discarded successfully",
  cancel: "Request cancelled successfully",
  APPROVED: "Request approved successfully",
  REJECTED: "Request rejected successfully",
};
exports.change = (action) => async (req, res) => {
  const data = await service.change(
    req.user,
    req.params.id,
    action,
    req.body || {},
  );
  res.json({
    success: true,
    message: messages[action === "decide" ? data.status : action],
    data,
  });
};
