import React, { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import HeroBars from "./HeroBars";

// Note: this screen deliberately uses slate colours and avoids classes such as
// `text-white` / `bg-gray-950`, which src/index.css remaps for light mode.

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-base text-slate-100 " +
  "placeholder-slate-500 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 " +
  "aria-[invalid=true]:border-rose-400";

const Brand = () => (
  <div className="flex items-center gap-3">
    <img src="/algo.svg" alt="" className="h-9 w-9" />
    <span className="text-xl font-bold tracking-tight text-slate-100">AlgoVisualizer</span>
  </div>
);

export function AuthShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 lg:grid lg:grid-cols-[1.15fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-slate-800 p-12 lg:flex xl:p-16">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="relative">
          <Brand />
        </div>
        <div className="relative">
          <h1 className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text pb-1 text-5xl font-black leading-[1.05] tracking-tight text-transparent xl:text-6xl">
            Learn algorithms by watching them run.
          </h1>
          <p className="mt-5 max-w-md text-lg text-slate-300">
            Step through sorting, graphs, trees, dynamic programming and more, one operation at a time.
          </p>
        </div>
        <div className="relative h-56 xl:h-64">
          <HeroBars />
        </div>
      </section>

      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:min-h-0">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Brand />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export function Field({ id, label, ...props }) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-300">
        {label}
      </label>
      <input id={id} className={inputClass} {...props} />
    </div>
  );
}

export function PasswordField({ id, label, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-300">
        {label}
      </label>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} className={`${inputClass} pr-11`} {...props} />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}

export function SubmitButton({ busy, children }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-4 py-3 font-semibold text-slate-50 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 disabled:cursor-progress disabled:opacity-70"
    >
      {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export const linkButton =
  "font-semibold text-blue-400 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded";
