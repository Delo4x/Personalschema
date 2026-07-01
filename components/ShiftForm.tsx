"use client";

import { useState } from "react";
import { addShiftAction, updateShiftAction } from "@/app/admin/actions";
import toast from "react-hot-toast";
import type { Shift } from "@/lib/types";

interface Props {
  userId: string;
  editShift?: Shift | null;
  onClose: () => void;
}

export default function ShiftForm({ userId, editShift, onClose }: Props) {
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const result = editShift
      ? await updateShiftAction(editShift.id, formData)
      : await addShiftAction(userId, formData);

    setLoading(false);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success(editShift ? "Pass uppdaterat!" : "Pass tillagt!");
      onClose();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">Datum</label>
          <input
            name="date"
            type="date"
            required
            defaultValue={editShift?.date ?? today}
            className="input-field"
          />
        </div>
        <div>
          <label className="label">Starttid</label>
          <input
            name="start_time"
            type="time"
            required
            defaultValue={editShift?.start_time ?? "09:00"}
            className="input-field"
          />
        </div>
        <div>
          <label className="label">Sluttid</label>
          <input
            name="end_time"
            type="time"
            required
            defaultValue={editShift?.end_time ?? "17:00"}
            className="input-field"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Roll</label>
          <select
            name="work_role"
            required
            defaultValue={editShift?.work_role ?? ""}
            className="input-field"
          >
            <option value="">Välj roll...</option>
            <option value="kokket">Köket</option>
            <option value="disken">Disken</option>
            <option value="servitor">Servitör</option>
          </select>
        </div>
        <div>
          <label className="label">Anteckning (valfri)</label>
          <input
            name="notes"
            type="text"
            defaultValue={editShift?.notes ?? ""}
            className="input-field"
            placeholder="t.ex. Öppningspass"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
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
              Sparar...
            </>
          ) : editShift ? (
            "Spara ändringar"
          ) : (
            "Lägg till pass"
          )}
        </button>
      </div>
    </form>
  );
}
