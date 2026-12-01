// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RowActions } from "./RowActions";

describe("RowActions", () => {
  afterEach(cleanup);

  it("names the row in each button label", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(<RowActions itemName="Komsel Barat" onEdit={onEdit} onDelete={onDelete} />);

    fireEvent.click(screen.getByRole("button", { name: "Ubah Komsel Barat" }));
    expect(onEdit).toHaveBeenCalledOnce();
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Hapus Komsel Barat" }));
    expect(onDelete).toHaveBeenCalledOnce();
  });
});
