import React, { useState } from "react";
import { useQBConnection } from "../context/QBConnectionContext";
import Modal from "./Modal";

export default function RequireQBConnection({ children }) {
  const { status, connect } = useQBConnection();
  const [open, setOpen] = useState(false);

  if (status.connected) return children;

  return (
    <div className="p-6">
      <div className="max-w-2xl">
        <h1 className="text-xl font-semibold text-slate-900">Connect to QuickBooks first</h1>
        <p className="mt-2 text-sm text-slate-600">
          This function requires an active connection to a QuickBooks Desktop company file.
        </p>
        <button
          onClick={() => setOpen(true)}
          className="mt-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 text-sm font-medium"
        >
          Connect
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Connect to QuickBooks Desktop">
        <p className="text-sm text-slate-600">
          Click “Connect” to establish a session with the currently open company file.
        </p>
        {status.error && (
          <div className="mt-3 rounded-md bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">
            {status.error}
          </div>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={() => setOpen(false)} className="px-3 py-2 text-sm rounded-md border">
            Cancel
          </button>
          <button
            onClick={async () => {
              const ok = await connect();
              if (ok) setOpen(false);
            }}
            className="px-3 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-500"
            disabled={status.checking}
          >
            {status.checking ? "Connecting..." : "Connect"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
