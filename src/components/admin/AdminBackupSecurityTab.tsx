"use client";

import React, { useEffect, useState } from "react";
import { Download, RotateCcw, Save, Shield, Trash2, Upload } from "lucide-react";

interface BackupInfo {
  filename: string;
  label: string;
  createdAt: string;
  sizeBytes: number;
}

interface AdminBackupSecurityTabProps {
  adminEmail: string;
  usingDefaultPassword: boolean;
  onRestoredData: () => Promise<void>;
  onCredentialsUpdated: (newEmail: string) => void;
}

export function AdminBackupSecurityTab({
  adminEmail,
  usingDefaultPassword,
  onRestoredData,
  onCredentialsUpdated,
}: AdminBackupSecurityTabProps) {
  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const [snapshotLabel, setSnapshotLabel] = useState("");
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);
  const [confirmRestoreFile, setConfirmRestoreFile] = useState<string | null>(null);
  const [pendingImportJson, setPendingImportJson] = useState<unknown | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newEmail, setNewEmail] = useState(adminEmail);
  const [newPassword, setNewPassword] = useState("");
  const [credFeedback, setCredFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const loadBackups = async () => {
    const res = await fetch("/api/admin/backups", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setBackups(json.backups || []);
    }
  };

  useEffect(() => {
    loadBackups();
  }, []);

  const handleCreateSnapshot = async () => {
    setBackupFeedback(null);
    const res = await fetch("/api/admin/backups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create",
        label: snapshotLabel.trim() || "Manual Admin Snapshot",
      }),
    });
    if (res.ok) {
      setSnapshotLabel("");
      setBackupFeedback("Restore point created on server.");
      loadBackups();
    }
  };

  const handleRestoreSnapshot = async () => {
    if (!confirmRestoreFile) return;
    const res = await fetch("/api/admin/backups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore_file", filename: confirmRestoreFile }),
    });
    const json = await res.json();
    setConfirmRestoreFile(null);
    if (res.ok) {
      setBackupFeedback(json.message || "Backup restored.");
      await onRestoredData();
      loadBackups();
    } else {
      setBackupFeedback(json.error || "Failed to restore backup.");
    }
  };

  const handleDeleteSnapshot = async (filename: string) => {
    await fetch("/api/admin/backups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", filename }),
    });
    loadBackups();
  };

  const handleImportFile = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    try {
      const text = await files[0].text();
      const parsed = JSON.parse(text);
      setPendingImportJson(parsed);
    } catch {
      setBackupFeedback("Selected file is not a valid JSON backup.");
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingImportJson) return;
    const res = await fetch("/api/admin/backups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore_json", payload: pendingImportJson }),
    });
    const json = await res.json();
    setPendingImportJson(null);
    if (res.ok) {
      setBackupFeedback(json.message || "Imported backup restored successfully.");
      await onRestoredData();
      loadBackups();
    } else {
      setBackupFeedback(json.error || "Backup import failed.");
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredFeedback(null);
    const res = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newEmail, newPassword }),
    });
    const json = await res.json();
    if (res.ok) {
      setCredFeedback({ ok: true, text: json.message });
      setCurrentPassword("");
      setNewPassword("");
      onCredentialsUpdated(json.email);
    } else {
      setCredFeedback({ ok: false, text: json.error || "Update failed." });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl font-medium text-brand-black">
          Backups, Recovery & Admin Security
        </h2>
        <p className="mt-1 text-xs text-brand-charcoal/80">
          Create full website backups (products, company info, pages, orders, customers, and
          chats), restore previous snapshots, or update your administrator login password.
        </p>
      </div>

      {/* Backups */}
      <section className="space-y-5 border border-brand-lightgrey bg-brand-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="font-serif text-xl font-medium text-brand-black">
            Database Backup & Recovery
          </h3>
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/admin/backups?download=current"
              className="inline-flex h-9 items-center gap-2 border border-brand-black px-4 text-xs font-medium uppercase tracking-wider hover:bg-brand-black hover:text-brand-white"
            >
              <Download className="h-3.5 w-3.5" />
              Download Full JSON Backup
            </a>
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-brand-lightgrey bg-brand-offwhite px-4 text-xs font-medium uppercase tracking-wider hover:border-brand-black">
              <Upload className="h-3.5 w-3.5" />
              Import Backup File
              <input
                type="file"
                accept=".json,application/json"
                onChange={(e) => handleImportFile(e.target.files)}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border border-brand-lightgrey bg-brand-offwhite p-4">
          <input
            type="text"
            value={snapshotLabel}
            onChange={(e) => setSnapshotLabel(e.target.value)}
            placeholder="Snapshot label (e.g. Before Price Update)"
            className="h-9 flex-1 border border-brand-lightgrey bg-brand-white px-3 text-xs"
          />
          <button
            type="button"
            onClick={handleCreateSnapshot}
            className="inline-flex h-9 items-center gap-2 bg-brand-black px-4 text-xs font-medium uppercase tracking-wider text-brand-white hover:bg-brand-charcoal"
          >
            <Save className="h-3.5 w-3.5" />
            Save Server Restore Point
          </button>
        </div>

        {backupFeedback && (
          <p className="border border-brand-black bg-brand-offwhite px-4 py-2.5 text-xs text-brand-black">
            {backupFeedback}
          </p>
        )}

        <div className="divide-y divide-brand-lightgrey border border-brand-lightgrey">
          {backups.length === 0 ? (
            <p className="p-4 text-xs text-brand-charcoal/70">
              No server snapshots saved yet. Click &quot;Save Server Restore Point&quot; above to
              create one.
            </p>
          ) : (
            backups.map((b) => (
              <div
                key={b.filename}
                className="flex flex-wrap items-center justify-between gap-3 p-3.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-brand-black">{b.label}</p>
                  <p className="text-brand-charcoal/70">
                    {new Date(b.createdAt).toLocaleString("en-IN")} ·{" "}
                    {(b.sizeBytes / 1024).toFixed(1)} KB
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmRestoreFile(b.filename)}
                    className="inline-flex items-center gap-1 border border-brand-black px-3 py-1 text-[11px] font-medium uppercase tracking-wider hover:bg-brand-black hover:text-brand-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Restore
                  </button>
                  <a
                    href={`/api/admin/backups?download=${encodeURIComponent(b.filename)}`}
                    className="border border-brand-lightgrey px-2.5 py-1 text-[11px] uppercase tracking-wider hover:border-brand-black"
                  >
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDeleteSnapshot(b.filename)}
                    aria-label="Delete snapshot"
                    className="border border-red-300 p-1 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Admin Security */}
      <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-brand-black" />
          <h3 className="font-serif text-xl font-medium text-brand-black">
            Administrator Credentials
          </h3>
        </div>

        {usingDefaultPassword && (
          <div className="border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            You are currently using the initial default administrator password. For production
            security, please change your password below.
          </div>
        )}

        <form onSubmit={handleUpdateCredentials} className="grid max-w-xl gap-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Current Password *
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Admin Email *
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              New Password (min 8 characters) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>

          {credFeedback && (
            <p
              className={`border px-3 py-2 text-xs ${
                credFeedback.ok
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-red-300 bg-red-50 text-red-800"
              }`}
            >
              {credFeedback.text}
            </p>
          )}

          <button
            type="submit"
            className="h-10 w-fit bg-brand-black px-6 text-xs font-medium uppercase tracking-wider text-brand-white hover:bg-brand-charcoal"
          >
            Update Admin Login
          </button>
        </form>
      </section>

      {/* Confirm Restore Modal */}
      {confirmRestoreFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-brand-black bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium">Restore Server Snapshot?</h3>
            <p className="mt-2 text-xs text-brand-charcoal">
              Restoring <strong>{confirmRestoreFile}</strong> will replace current website content,
              orders, customers, and chats. An automatic safety snapshot of your current data will
              be saved first.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmRestoreFile(null)}
                className="h-9 border border-brand-lightgrey px-4 text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRestoreSnapshot}
                className="h-9 bg-brand-black px-4 text-xs font-medium uppercase tracking-wider text-white"
              >
                Confirm Restore
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Import JSON Modal */}
      {Boolean(pendingImportJson) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-brand-black bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium">Import Backup File?</h3>
            <p className="mt-2 text-xs text-brand-charcoal">
              This will restore products, company info, website content, orders, customers, and
              enquiries from the uploaded JSON file. A pre-import safety backup is created
              automatically.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingImportJson(null)}
                className="h-9 border border-brand-lightgrey px-4 text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="h-9 bg-brand-black px-4 text-xs font-medium uppercase tracking-wider text-white"
              >
                Confirm Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
