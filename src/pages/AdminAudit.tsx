import { useEffect, useState } from "react";
import { downloadAdminAuditCsv, fetchAdminAuditLogs, type AuditLogItem } from "../api/adminAudit";

export default function AdminAudit() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const data = await fetchAdminAuditLogs();
      setLogs(data);
    } catch (error) {
      console.error("Failed to load audit logs", error);
      alert("Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const blob = await downloadAdminAuditCsv();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to export audit CSV", error);
      alert("Failed to export audit CSV.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h1 className="text-3xl font-bold text-foreground">Admin Audit Logs</h1>
        <p className="text-muted-foreground mt-2">Recent security and admin actions (latest 100).</p>
      </div>

      <div className="glass-card p-6">
        <div className="flex justify-end mb-4 gap-3">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground disabled:opacity-60"
          >
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
          <button
            type="button"
            onClick={loadLogs}
            className="px-4 py-2 rounded-lg bg-secondary text-foreground"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading audit logs...</p>
        ) : logs.length === 0 ? (
          <p className="text-muted-foreground">No audit records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="text-left border-b border-border">
                  <th className="py-3 pr-3">Time</th>
                  <th className="py-3 pr-3">Action</th>
                  <th className="py-3 pr-3">Actor</th>
                  <th className="py-3">Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-border/40 align-top">
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 pr-3">{log.action}</td>
                    <td className="py-3 pr-3">{log.actorEmail}</td>
                    <td className="py-3 break-words">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
