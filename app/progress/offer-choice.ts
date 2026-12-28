// Remembers "Not now" in this browser, so the offer to save is made only once.
const key = "unstuck-progress-offer";

export function offerDeclined() {
  try { return localStorage.getItem(key) === "declined"; } catch { return false; }
}

export function setOfferDeclined(declined: boolean) {
  try {
    if (declined) localStorage.setItem(key, "declined");
    else localStorage.removeItem(key);
  } catch {
    // Without browser storage, the offer simply appears again next time.
  }
}
