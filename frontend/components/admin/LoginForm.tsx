"use client";

import { useActionState, useEffect, useState } from "react";
import { useToast } from "@/components/ToastProvider";
import { ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { login } from "@/app/admin/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [show, setShow] = useState(false);
  const toast = useToast();
  useEffect(() => {
    if (state?.error) toast.show({ kind: "error", title: "Couldn't sign in", text: state.error });
  }, [state, toast]);
  return (
    <form action={action} className="mt-8 space-y-5">
      <label className="block">
        <span className="adm-label">Password</span>
        <span className="relative block">
          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            name="password"
            type={show ? "text" : "password"}
            required
            autoFocus
            autoComplete="current-password"
            placeholder="Enter your admin password"
            className="adm-input !pl-10 !pr-11 !py-3"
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
      {state?.error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="adm-btn w-full !py-3.5 group">
        {pending ? "Signing in…" : "Sign in"}
        {!pending && <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />}
      </button>
    </form>
  );
}
