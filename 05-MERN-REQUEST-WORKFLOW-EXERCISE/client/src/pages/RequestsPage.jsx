import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { all, mine } from "../api/requestApi";
import { useAuth } from "../context/AuthContext";
import { money, date, failure } from "../utils/validators";
import StatusBadge from "../components/StatusBadge";
import Loading from "../components/Loading";
import Message from "../components/Message";
export default function RequestsPage() {
  const admin = useAuth().user.role === "ADMIN";
  const navigate = useNavigate();
  const { state } = useLocation();
  const [filter, setFilter] = useState("All");
  const [records, setRecords] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let active = true;
    const fetchList = admin ? all : mine;
    fetchList()
      .then((r) => {
        if (active) setRecords(r.data.data);
      })
      .catch((e) => {
        if (active) setError(failure(e));
      });
    return () => {
      active = false;
    };
  }, [admin]);
  const rows = records?.filter((r) => filter === "All" || r.status === filter);
  return (
    <>
      <div className="row between">
        <h1>Requests</h1>
        {!admin && (
          <Link className="button" to="/requests/new">
            New request
          </Link>
        )}
      </div>
      <Message value={state} />
      <section>
        <label className="filter">
          Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {[
              "All",
              ...(admin ? [] : ["DRAFT"]),
              "PENDING",
              "APPROVED",
              "REJECTED",
              "CANCELLED",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        {error ? (
          <Message value={error} />
        ) : !rows ? (
          <Loading />
        ) : !rows.length ? (
          <p>No requests yet.</p>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {admin && <th>Requester</th>}
                  <th>Loan type</th>
                  <th>Amount</th>
                  <th>Tenure</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r._id}
                    onClick={() => navigate("/requests/" + r._id)}
                  >
                    {admin && (
                      <td>
                        {r.user?.name}
                        <br />
                        {r.user?.email}
                      </td>
                    )}
                    <td>
                      <Link
                        onClick={(e) => e.stopPropagation()}
                        to={"/requests/" + r._id}
                      >
                        {r.loanType}
                      </Link>
                    </td>
                    <td>{money(r.amount)}</td>
                    <td>{r.tenureMonths} months</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td>{date(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
