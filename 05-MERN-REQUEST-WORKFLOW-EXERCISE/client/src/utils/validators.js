export const types = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];
export function validateLoan(v) {
  const errors = {};
  if (!types.includes(v.loanType)) errors.loanType = "Choose a loan type.";
  if (!(Number(v.amount) >= 10000 && Number(v.amount) <= 10000000))
    errors.amount = "Enter ₹10,000 to ₹1,00,00,000.";
  if (
    !Number.isInteger(+v.tenureMonths) ||
    v.tenureMonths < 6 ||
    v.tenureMonths > 360
  )
    errors.tenureMonths = "Enter 6 to 360 whole months.";
  if (v.purpose.trim().length < 10 || v.purpose.trim().length > 200)
    errors.purpose = "Use 10 to 200 characters.";
  return errors;
}
export function validateAuth(v, signup) {
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()))
    errors.email = "Enter a valid email.";
  if (!v.password) errors.password = "Enter your password.";
  if (signup) {
    if (!v.name.trim()) errors.name = "Enter your name.";
    if (!Number.isInteger(+v.age) || +v.age < 18)
      errors.age = "Enter a whole number of at least 18.";
    if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*[^a-zA-Z0-9\s]).{8,}$/.test(v.password))
      errors.password =
        "Use 8 or more characters including uppercase, lowercase and a symbol.";
  }
  return errors;
}
export const failure = (e) => ({
  error: true,
  message:
    e.response?.data?.message || "Cannot reach the server. Please try again.",
  errors: e.response?.data?.errors,
});
export const money = (n) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const date = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
