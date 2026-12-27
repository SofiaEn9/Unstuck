"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type Profile = { firstName: string; lastName: string; email: string };
const storageKey = "unstuck.profile-details";

export function ProfileSettings() {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return;
      const details = JSON.parse(saved) as Partial<Profile>;
      for (const key of ["firstName", "lastName", "email"] as const) {
        const input = form.current?.elements.namedItem(key);
        if (input instanceof HTMLInputElement && typeof details[key] === "string") input.value = details[key];
      }
    } catch {
      // The form remains available if browser storage is unavailable.
    }
  }, []);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const details: Profile = { firstName: String(data.get("firstName") ?? "").trim(), lastName: String(data.get("lastName") ?? "").trim(), email: String(data.get("email") ?? "").trim() };
    try {
      localStorage.setItem(storageKey, JSON.stringify(details));
      setStatus("Profile details saved in this browser.");
    } catch {
      setStatus("Could not save profile details in this browser.");
    }
  }

  return <form ref={form} className="profile-settings" onSubmit={save} onChange={() => setStatus("")}>
    <p>These details are stored in this browser.</p>
    {([ ["firstName", "First name", "given-name"], ["lastName", "Last name", "family-name"], ["email", "Email address", "email"] ] as const).map(([key, label, autocomplete]) =>
      <label key={key}>{label}
        <input name={key} type={key === "email" ? "email" : "text"} autoComplete={autocomplete} maxLength={key === "email" ? 254 : 100}/>
      </label>
    )}
    <button className="action-primary" type="submit">Save details</button>
    <p role="status">{status}</p>
  </form>;
}
