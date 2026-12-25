"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Lock, X } from "lucide-react";
import { changePassword, type PasswordState } from "@/app/admin/actions";
import { useToast } from "@/components/ToastProvider";

function strength(pw: string) {
  let score = 0;
  if (pw.length >= 10) score++;
  if (pw.length >= 14) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  const levels = [
    { label: "Too weak", color: "#ef4444" },
    { label: "Weak", color: "#f97316" },
    { label: "Fair", color: "#eab308" },
    { label: "Good", color: "#22c55e" },
    { label: "Strong", color: "#10b981" },
    { label: "Very strong", color: "#059669" },
  ];
  return { score, ...levels[score] };
}

function PwInput({
  name,
  label,
  value,
  onChange,
  invalid,
  autoComplete,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
  autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className="adm-label">{label}</span>
      <span className="relative block">
        <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          className={`adm-input !pl-10 !pr-11 ${invalid ? "!border-red-400 !bg-red-50/50" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </span>
    </label>
  );
}

export default function PasswordForm({ dbReady }: { dbReady: boolean }) {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, undefined);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const toast = useToast();
  const last = useRef<PasswordState>(undefined);

  useEffect(() => {
    if (!state || state === last.current) return;
    last.current = state;
    if (state.ok) {
      toast.show({ kind: "success", title: "Password changed", text: "Use your new password next time you sign in. Other devices were signed out." });
      setCurrent(""); // eslint-disable-line react-hooks/set-state-in-effect
      setNext("");
      setConfirm("");
    } else if (state.error) {
      toast.show({ kind: "error", title: "Password not changed", text: state.error });
    }
  }, [state, toast]);

  const s = strength(next);
  const rules = [
    { ok: next.length >= 10, text: "At least 10 characters" },
    { ok: /[a-zA-Z]/.test(next) && /\d/.test(next), text: "Letters and numbers" },
    { ok: next.length > 0 && next !== current, text: "Different from the current one" },
  ];
  const matches = confirm.length > 0 && confirm === next;

  return (
    <form action={action} className="adm-card p-6 md:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <span className="grid place-items-center w-11 h-11 rounded-2xl bg-blue-50 text-blue-600"><KeyRound size={20} /></span>
        <div>
          <h2 className="font-semibold text-slate-900">Change password</h2>
          <p className="text-sm text-slate-500">You&apos;ll stay signed in here; other devices are signed out.</p>
        </div>
      </div>

      <PwInput name="current" label="Current password" value={current} onChange={setCurrent} invalid={state?.field === "current"} autoComplete="current-password" />

      <div>
        <PwInput name="next" label="New password" value={next} onChange={setNext} invalid={state?.field === "next"} autoComplete="new-password" />
        {next && (
          <div className="mt-2.5">
            <div className="flex gap-1.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="h-1.5 flex-1 rounded-full transition-colors duration-300"
                  style={{ background: i < s.score ? s.color : "#e2e8f0" }}
                />
              ))}
            </div>
            <p className="mt-1.5 text-xs font-semibold" style={{ color: s.color }}>{s.label}</p>
          </div>
        )}
        <ul className="mt-3 grid sm:grid-cols-3 gap-2">
          {rules.map((r) => (
            <li key={r.text} className={`flex items-center gap-1.5 text-xs ${r.ok ? "text-emerald-600" : "text-slate-400"}`}>
              <span className={`grid place-items-center w-4 h-4 rounded-full ${r.ok ? "bg-emerald-100" : "bg-slate-100"}`}>
                {r.ok ? <Check size={11} /> : <X size={10} />}
              </span>
              {r.text}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <PwInput name="confirm" label="Confirm new password" value={confirm} onChange={setConfirm} invalid={state?.field === "confirm"} autoComplete="new-password" />
        {confirm && (
          <p className={`mt-1.5 flex items-center gap-1.5 text-xs font-medium ${matches ? "text-emerald-600" : "text-red-500"}`}>
            {matches ? <Check size={13} /> : <X size={13} />} {matches ? "Passwords match" : "Passwords don't match yet"}
          </p>
        )}
      </div>

      {state?.error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>
      )}

      <div className="pt-2 border-t border-slate-100">
        <button
          disabled={pending || !dbReady || !rules.every((r) => r.ok) || !matches || !current}
          className="adm-btn mt-4"
        >
          <KeyRound size={16} /> {pending ? "Saving…" : "Change password"}
        </button>
      </div>
    </form>
  );
}
