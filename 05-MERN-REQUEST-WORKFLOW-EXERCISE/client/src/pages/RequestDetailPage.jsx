import { useState, useEffect, useRef } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/requestApi";
import { date, money, failure } from "../utils/validators";
import ConfirmInline from "../components/ConfirmInline";
import StatusBadge from "../components/StatusBadge";
import Message from "../components/Message";
import Loading from "../components/Loading";
import { LoanForm } from "./RequestNewPage";
export default function RequestDetailPage() {
  const { id } = useParams();
  return <Detail key={id} id={id} />;
}
function Detail({ id }) {
  const admin = useAuth().user.role === "ADMIN";
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [notice, setNotice] = useState(useLocation().state);
  const [error, setError] = useState(null);
  const [revision, refresh] = useState(0);
  const [mode, setMode] = useState("");
  const [remarks, setRemarks] = useState("");
  const [actions, setActions] = useState({});
  const lock = useRef(false);
  const busy = Object.values(actions).includes("running");
  useEffect(() => {
    let active = true;
    api
      .read(id)
      .then((r) => {
        if (active) setRecord(r.data.data);
      })
      .catch((e) => {
        if (active) setError(failure(e));
      });
    return () => {
      active = false;
    };
  }, [id, revision]);
  function choose(action) {
    setNotice(null);
    if (["Approve", "Reject"].includes(action)) {
      if (action === "Reject" && !remarks.trim())
        return setNotice({
          error: true,
          message: "Remarks are required when rejecting a request",
        });
      if (remarks.trim().length > 300)
        return setNotice({
          error: true,
          message: "Use at most 300 characters for remarks.",
        });
    }
    setMode(action);
  }
  async function execute(body) {
    if (lock.current) return;
    lock.current = true;
    const mark = (status) =>
      setActions((prev) => ({ ...prev, [mode]: status }));
    mark("running");
    setNotice(null);
    function reload() {
      setMode("");
      setRecord(null);
      refresh((n) => n + 1);
    }
    try {
      const operations = {
        Edit: () => api.edit(id, body),
        Submit: () => api.submit(id),
        Discard: () => api.discard(id),
        Cancel: () => api.cancel(id),
        Approve: () => api.decide(id, { status: "APPROVED", remarks }),
        Reject: () => api.decide(id, { status: "REJECTED", remarks }),
      };
      const { data } = await operations[mode]();
      mark("done");
      if (mode === "Discard")
        return navigate("/requests", {
          replace: true,
          state: { message: data.message, note: "Draft discarded." },
        });
      setNotice({ message: data.message });
      reload();
    } catch (e) {
      mark("failed");
      if (e.response?.status === 404) {
        setNotice(null);
        setError(failure(e));
        return;
      }
      setNotice(failure(e));
      if (e.response?.status === 409) reload();
    } finally {
      lock.current = false;
    }
  }
  const back = <Link to="/requests">← Requests</Link>;
  if (error || !record)
    return (
      <>
        {back}
        <Message value={notice} />
        {error ? <Message value={error} /> : <Loading />}
      </>
    );
  const r = record;
  const buttons =
    r.status === "PENDING"
      ? admin
        ? ["Approve", "Reject"]
        : ["Cancel"]
      : !admin && r.status === "DRAFT"
        ? ["Edit", "Submit", "Discard"]
        : [];
  const fields = {
    "Request ID": r._id,
    Requester: r.user?.name,
    Email: r.user?.email,
    Role: r.user?.role,
    Amount: money(r.amount),
    Tenure: r.tenureMonths + " months",
    Purpose: r.purpose,
    Created: date(r.createdAt),
    Updated: date(r.updatedAt),
    Submitted: date(r.submittedAt),
    "Reviewed by": r.reviewedBy?.name,
    "Reviewer email": r.reviewedBy?.email,
    Reviewed: date(r.reviewedAt),
    Remarks: r.remarks,
  };
  return (
    <>
      {back}
      <div className="row between">
        <h1>{r.loanType} loan</h1>
        <StatusBadge status={r.status} />
      </div>
      <Message value={notice} />
      <section>
        {mode === "Edit" ? (
          <LoanForm
            initial={r}
            busy={busy}
            save={execute}
            close={() => choose("")}
          />
        ) : (
          <>
            <dl>
              {Object.entries(fields).map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value || "—"}</dd>
                </div>
              ))}
            </dl>
            {admin && buttons.length > 0 && (
              <label>
                Remarks
                <textarea
                  disabled={!!mode}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
              </label>
            )}
            {mode ? (
              <ConfirmInline
                action={mode}
                busy={busy}
                yes={() => execute()}
                no={() => choose("")}
              />
            ) : (
              <div className="row">
                {buttons.map((b) => (
                  <button
                    className={
                      ["Discard", "Reject", "Cancel"].includes(b)
                        ? "danger"
                        : ""
                    }
                    key={b}
                    onClick={() => choose(b)}
                    disabled={busy}
                  >
                    {b}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
