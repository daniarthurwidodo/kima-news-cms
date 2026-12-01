// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchContactOptions } from "@/shared/data/contactOptionsApiClient";
import { ContactPicSelect } from "./ContactPicSelect";

vi.mock("@/shared/data/contactOptionsApiClient", () => ({ fetchContactOptions: vi.fn() }));

const BUDI = { id: "1", name: "Budi", role: "Bendahara" };
const renderSelect = (fieldError?: string, onValueChange = vi.fn()) =>
  render(<ContactPicSelect name="picContactId" value="" fieldError={fieldError} onValueChange={onValueChange} />);

describe("ContactPicSelect", () => {
  afterEach(() => {
    cleanup();
    vi.mocked(fetchContactOptions).mockReset();
  });

  it("is disabled and says it's loading until the contacts arrive", async () => {
    vi.mocked(fetchContactOptions).mockResolvedValue([BUDI]);
    renderSelect();

    const select = screen.getByLabelText<HTMLSelectElement>("PIC");
    expect(select.disabled).toBe(true);
    expect(select.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("option", { name: "Memuat kontak…" })).toBeTruthy();

    expect(await screen.findByRole("option", { name: "Budi — Bendahara" })).toBeTruthy();
    expect(select.disabled).toBe(false);
    expect(select.getAttribute("aria-busy")).toBeNull();
    expect(screen.getByRole("option", { name: "Pilih PIC" })).toBeTruthy();
  });

  it("reports the picked contact id", async () => {
    vi.mocked(fetchContactOptions).mockResolvedValue([BUDI]);
    const onValueChange = vi.fn();
    renderSelect(undefined, onValueChange);
    await screen.findByRole("option", { name: "Budi — Bendahara" });

    fireEvent.change(screen.getByLabelText("PIC"), { target: { value: "1" } });

    expect(onValueChange).toHaveBeenCalledWith("1");
  });

  it("keeps the load error visible next to a field error", async () => {
    vi.mocked(fetchContactOptions).mockRejectedValue(new Error("Gagal memuat daftar kontak"));
    renderSelect("Pilih PIC");

    const error = await screen.findByText(/Gagal memuat daftar kontak/);
    expect(error.textContent).toContain("Pilih PIC");
    expect(screen.getByLabelText("PIC").getAttribute("aria-describedby")).toBe(error.id);
  });
});
