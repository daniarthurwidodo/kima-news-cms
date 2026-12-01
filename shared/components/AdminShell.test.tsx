// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { AdminShell } from "./AdminShell";

vi.mock("next/navigation", () => ({ usePathname: () => "/admin/warta" }));

describe("AdminShell", () => {
  beforeAll(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  });
  afterEach(cleanup);

  it("shows every group and item from the style guide", () => {
    render(<AdminShell>isi</AdminShell>);
    for (const label of ["Konten", "Komunitas", "Giving", "Direktori", "Pengaturan"]) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }
    for (const name of ["Renungan", "Warta", "Kotbah", "Komsel", "Prayer Req.", "Persembahan", "Contacts", "Profil Gereja", "Feature Flags"]) {
      expect(screen.getByRole("link", { name })).toBeTruthy();
    }
  });

  it("lists Profil Gereja above Feature Flags in Pengaturan", () => {
    render(<AdminShell>isi</AdminShell>);
    const links = screen.getAllByRole("link").map((link) => link.textContent);
    expect(screen.getByRole("link", { name: "Profil Gereja" }).getAttribute("href")).toBe("/admin/church-profile");
    expect(links.indexOf("Profil Gereja")).toBe(links.indexOf("Feature Flags") - 1);
  });

  it("marks the current page as active", () => {
    render(<AdminShell>isi</AdminShell>);
    expect(screen.getByRole("link", { name: "Warta" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Kotbah" }).getAttribute("aria-current")).toBeNull();
  });

  it("renders the footer it is given", () => {
    render(<AdminShell footer={<button type="button">Logout</button>}>isi</AdminShell>);
    expect(screen.getByRole("button", { name: "Logout" })).toBeTruthy();
  });
});
