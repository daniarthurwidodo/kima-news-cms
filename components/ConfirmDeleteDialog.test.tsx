// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmDeleteDialog } from "./ConfirmDeleteDialog";
import { EntitySheet } from "./EntitySheet";

describe("ConfirmDeleteDialog", () => {
  afterEach(cleanup);

  it("confirms the delete", () => {
    const onConfirm = vi.fn();
    render(<ConfirmDeleteDialog isOpen description="Hapus komsel ini?" onClose={vi.fn()} onConfirm={onConfirm} />);
    expect(screen.getByText("Hapus komsel ini?")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Hapus" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});

describe("EntitySheet", () => {
  afterEach(cleanup);

  it("submits the form without reloading the page", () => {
    const onSubmit = vi.fn();
    render(
      <EntitySheet isOpen title="Tambah" onClose={vi.fn()} onSubmit={onSubmit}>
        <input name="judul" />
      </EntitySheet>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("disables Simpan while saving", () => {
    render(<EntitySheet isOpen isSaving title="Tambah" onClose={vi.fn()} onSubmit={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Menyimpan…" })).toHaveProperty("disabled", true);
  });
});
