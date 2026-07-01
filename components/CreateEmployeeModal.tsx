"use client";

import { useState, useRef } from "react";
import { createEmployeeAction } from "@/app/admin/actions";
import toast from "react-hot-toast";

export default function CreateEmployeeModal() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await createEmployeeAction(formData);
    setLoading(false);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Medarbetare skapad!");
      formRef.current?.reset();
      setOpen(false);
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Lägg till medarbetare
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="relative w-full max-w-md card p-6 shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white">Ny medarbetare</h2>
              <button
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Fullständigt namn</label>
                <input
                  name="full_name"
                  type="text"
                  required
                  className="input-field"
                  placeholder="Anna Svensson"
                />
              </div>
              <div>
                <label className="label">Användarnamn</label>
                <input
                  name="username"
                  type="text"
                  required
                  className="input-field"
                  placeholder="anna.svensson"
                  pattern="[a-z0-9._-]+"
                  title="Endast gemener, siffror, punkt, underscore och bindestreck"
                />
              </div>
              <div>
                <label className="label">Lösenord</label>
                <input
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  className="input-field"
                  placeholder="Minst 6 tecken"
                />
              </div>
              <div>
                <label className="label">Roll i restaurangen</label>
                <select name="work_role" required className="input-field">
                  <option value="">Välj roll...</option>
                  <option value="kokket">Köket</option>
                  <option value="disken">Disken</option>
                  <option value="servitor">Servitör</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-secondary flex-1"
                >
                  Avbryt
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                      Skapar...
                    </>
                  ) : (
                    "Skapa konto"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
