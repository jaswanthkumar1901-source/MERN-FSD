export default function ConfirmInline({ action, busy, yes, no }) {
  return (
    <div className="row">
      <strong>
        {action === "Submit"
          ? "After submitting you cannot edit"
          : action + " this request?"}
      </strong>
      <button disabled={busy} onClick={yes}>
        {busy ? "Saving…" : "Yes"}
      </button>
      <button disabled={busy} className="light" onClick={no}>
        No
      </button>
    </div>
  );
}
