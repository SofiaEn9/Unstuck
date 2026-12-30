import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

// jsdom has no working pop-up dialogs, so open and close them the simple way.
HTMLDialogElement.prototype.showModal = function () { this.open = true; };
HTMLDialogElement.prototype.close = function () {
  if (!this.open) return;
  this.open = false;
  this.dispatchEvent(new Event("close"));
};

beforeEach(() => {
  localStorage.clear();
  // A test must say what the network answers. Nothing reaches the real internet.
  vi.stubGlobal("fetch", vi.fn(async (url: unknown) => { throw new Error(`Unexpected request in a unit test: ${url}`); }));
});
afterEach(cleanup);
