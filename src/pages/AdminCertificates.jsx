import { useCallback, useEffect, useState } from "react";
import StatusBadge from "../components/StatusBadge";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/formatDate";

const COLUMNS = ["Certificate ID", "Name", "Phone", "City", "State", "Issued On", "Status", "Action"];

export default function AdminCertificates() {
  const { token, logout } = useAuth();
  const [certificates, setCertificates] = useState([]);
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
      const data = await api.listCertificates(token);
      setCertificates(data.certificates);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [token, handleError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRevoke = async (cert) => {
    // Revoking can't be undone in this prototype, so ask first.
    if (!window.confirm(`Revoke certificate ${cert.certificateId} issued to ${cert.name}?`)) return;

    setBusyId(cert.certificateId);
    setNotice("");
    setError("");
    try {
      await api.revokeCertificate(cert.certificateId, token);
      setNotice(`Certificate ${cert.certificateId} revoked.`);
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
    await load();
  };

  return (
    <section>
      <h1 className="mb-6 text-2xl font-semibold">Certificates</h1>

      {notice && <p className="mb-4 rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>}
      {error && <p className="mb-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}

      {loading ? (
        <p className="rounded-lg border border-line bg-white p-6 text-muted">Loading certificates...</p>
      ) : certificates.length === 0 ? (
        <p className="rounded-lg border border-line bg-white p-6 text-muted">
          No certificates issued yet. Issue one from the Applications page.
        </p>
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
              {certificates.map((c) => (
                <tr key={c.certificateId} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium">{c.certificateId}</td>
                  <td className="px-4 py-3">{c.name}</td>
                  <td className="px-4 py-3">{c.phone}</td>
                  <td className="px-4 py-3">{c.city}</td>
                  <td className="px-4 py-3">{c.state}</td>
                  <td className="px-4 py-3">{formatDate(c.issuedOn)}</td>
                  <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-4 py-3">
                    {c.status === "Valid" ? (
                      <button disabled={busyId === c.certificateId} onClick={() => handleRevoke(c)} className="rounded border border-red-300 px-3 py-1 text-red-700 hover:bg-red-50 disabled:opacity-60">
                        Revoke
                      </button>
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
