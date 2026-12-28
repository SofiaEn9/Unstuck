"use client";

import Link from "next/link";
import { useRef, useState } from "react";

export type AccountNavigationProps = {
  account?: { firstName?: string; name?: string; email?: string; isAdmin?: boolean } | null;
  onLogin?: () => void | Promise<void>;
  onLogout?: () => void;
};

export function AccountNavigation({ account, onLogin, onLogout }: AccountNavigationProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function startLogin() {
    if (!onLogin) return;
    setBusy(true);
    setFailed(false);
    try { await onLogin(); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }

  if (account) {
    const displayName = account.name?.trim() || account.firstName?.trim() || "Account";
    const initials = displayName.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("");
    return <details className="account-menu" ref={menu}>
    <summary className="account-trigger account-avatar-trigger" aria-label={`Open profile menu for ${displayName}`}>
      <span className="account-avatar" aria-hidden="true">{initials}</span>
    </summary>
    <div className="account-menu-panel">
      <div className="account-profile-details">
        <span className="account-avatar" aria-hidden="true">{initials}</span>
        <strong>{displayName}</strong>
        {account.email && <span className="account-email">{account.email}</span>}
      </div>
      <Link href="/settings" onClick={() => { if (menu.current) menu.current.open = false; }}>Profile settings</Link>
      {account.isAdmin && <Link href="/admin/toolkits" onClick={() => { if (menu.current) menu.current.open = false; }}>Admin</Link>}
      <button type="button" disabled={!onLogout} onClick={() => { if (menu.current) menu.current.open = false; onLogout?.(); }}>Log out</button>
    </div>
  </details>;
  }

  return <>
    <button type="button" className="account-trigger" onClick={() => dialog.current?.showModal()}>Log in</button>
    <dialog ref={dialog} className="account-dialog" aria-labelledby="account-dialog-title" onClose={() => setFailed(false)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="account-dialog-content">
        <button className="account-close" type="button" aria-label="Close login dialog" onClick={() => dialog.current?.close()}>×</button>
        <h2 id="account-dialog-title">Log in to Unstuck</h2>
        <p>Continue with your Google account.</p>
        <button className="action-primary" type="button" disabled={!onLogin || busy} onClick={startLogin}>{busy ? "Please wait…" : "Continue with Google"}</button>
        {failed && <p role="alert">Could not start login. Please try again.</p>}
        {!onLogin && <p className="account-note">Login is not connected yet.</p>}
      </div>
    </dialog>
  </>;
}
