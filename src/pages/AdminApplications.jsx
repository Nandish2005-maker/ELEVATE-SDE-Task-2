import { useCallback, useEffect, useState } from "react";
import StatusBadge from "../components/StatusBadge";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";

const COLUMNS = ["Application ID", "Name", "Phone", "Gender", "City", "State", "Status", "Action"];

export default function AdminApplications() {
  const { token, logout } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  const handleError = useCallback(
    (err) => {
      if (err.status === 401) logout(); // token expired or invalid: back to the login page
      else setError(err.message);
    },
    [logout]
  );

  const load = useCallback(async () => {
    try {
      const data = await api.listApplications(token);
      setApplications(data.applications);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [token, handleError]);

  useEffect(() => {
    load();
  }, [load]);

  // Runs an admin action, shows the result, then reloads the table from the server
  const perform = async (applicationId, call, successMessage) => {
    setBusyId(applicationId);
    setNotice("");
    setError("");
    try {
      const data = await call();
      setNotice(successMessage(data));
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
    await load();
  };

  const approve = (a) =>
    perform(
      a.applicationId,
      () => api.approveApplication(a.applicationId, token),
      (d) => `#${d.applicationId} approved. Certificate ${d.certificateId} issued.`
    );

  const reject = (a) => {
    const reason = window.prompt(`Reject #${a.applicationId}? Enter a reason (optional):`);
    if (reason === null) return; // cancelled
    perform(
      a.applicationId,
      () => api.rejectApplication(a.applicationId, token, reason.trim()),
      (d) => `#${d.applicationId} rejected.`
    );
  };

  return (
    <section>
      <h1 className="mb-6 text-2xl font-semibold">Applications</h1>

      {notice && <p className="mb-4 rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>}
      {error && <p className="mb-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}

      {loading ? (
        <p className="rounded-lg border border-line bg-white p-6 text-muted">Loading applications...</p>
      ) : applications.length === 0 ? (
        <p className="rounded-lg border border-line bg-white p-6 text-muted">No applications yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-muted">
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c} className="px-4 py-3 font-medium">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a.applicationId} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium">#{a.applicationId}</td>
                  <td className="px-4 py-3">{a.name}</td>
                  <td className="px-4 py-3">{a.phone}</td>
                  <td className="px-4 py-3">{a.gender}</td>
                  <td className="px-4 py-3">{a.city}</td>
                  <td className="px-4 py-3">{a.state}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.status} />
                    {a.rejectionReason && <p className="mt-1 text-xs text-muted">Reason: {a.rejectionReason}</p>}
                  </td>
                  <td className="px-4 py-3">
                    {a.status === "Pending" ? (
                      <div className="flex gap-2">
                        <button disabled={busyId === a.applicationId} onClick={() => approve(a)} className="rounded bg-brand px-3 py-1 text-white hover:bg-brand-dark disabled:opacity-60">
                          Issue
                        </button>
                        <button disabled={busyId === a.applicationId} onClick={() => reject(a)} className="rounded border border-red-300 px-3 py-1 text-red-700 hover:bg-red-50 disabled:opacity-60">
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
