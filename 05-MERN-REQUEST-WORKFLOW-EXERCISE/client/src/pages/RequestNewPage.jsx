import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { types, validateLoan, failure } from "../utils/validators";
import { create } from "../api/requestApi";
import Message from "../components/Message";
export function LoanForm({ initial = {}, save, busy, close }) {
  const [errors, setErrors] = useState({});
  function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const issues = validateLoan(body);
    setErrors(issues);
    if (!busy && !Object.keys(issues).length)
      save({
        ...body,
        amount: +body.amount,
        tenureMonths: +body.tenureMonths,
        purpose: body.purpose.trim(),
      });
  }
  return (
    <form noValidate onSubmit={submit}>
      <label>
        Loan type
        <select name="loanType" defaultValue={initial.loanType || ""}>
          <option value="">Choose a type</option>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <em>{errors.loanType}</em>
      </label>
      <label>
        Amount (₹)
        <input name="amount" type="number" defaultValue={initial.amount} />
        <em>{errors.amount}</em>
      </label>
      <label>
        Tenure in months
        <input
          name="tenureMonths"
          type="number"
          defaultValue={initial.tenureMonths}
        />
        <em>{errors.tenureMonths}</em>
      </label>
      <label>
        Purpose
        <textarea
          name="purpose"
          defaultValue={initial.purpose}
          placeholder="Describe your plans in 10 to 200 characters"
        />
        <em>{errors.purpose}</em>
      </label>
      <div className="row">
        <button disabled={busy}>
          {busy ? "Saving…" : close ? "Save changes" : "Save as draft"}
        </button>
        {close && (
          <button
            type="button"
            disabled={busy}
            className="light"
            onClick={close}
          >
            Close
          </button>
        )}
      </div>
    </form>
  );
}
export default function RequestNewPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function save(body) {
    setBusy(true);
    setError(null);
    try {
      const { data } = await create(body);
      navigate("/requests/" + data.data._id, {
        replace: true,
        state: {
          message: data.message,
          note: "Draft saved. Submit it when you are ready.",
        },
      });
    } catch (e) {
      setError(failure(e));
      setBusy(false);
    }
  }
  return (
    <>
      <Link to="/requests">← Requests</Link>
      <h1>New request</h1>
      <section>
        <Message value={error} />
        <LoanForm busy={busy} save={save} />
      </section>
    </>
  );
}
