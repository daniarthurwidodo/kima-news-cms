// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/shared/data/apiClient";
import { uploadImage } from "@/shared/data/uploadApiClient";
import { ImagePicker } from "./ImagePicker";

vi.mock("@/shared/data/uploadApiClient", () => ({ uploadImage: vi.fn() }));

const pick = (file: File) => fireEvent.change(screen.getByLabelText("Gambar"), { target: { files: [file] } });
const PNG = new File(["x"], "a.png", { type: "image/png" });

describe("ImagePicker", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("uploads the chosen file and reports its url", async () => {
    vi.mocked(uploadImage).mockResolvedValue("/uploads/a.png");
    const onChange = vi.fn();
    render(<ImagePicker label="Gambar" value={null} onChange={onChange} />);
    pick(PNG);

    await waitFor(() => expect(onChange).toHaveBeenCalledWith("/uploads/a.png"));
    expect(uploadImage).toHaveBeenCalledWith(PNG);
  });

  it("shows why the server refused a file", async () => {
    vi.mocked(uploadImage).mockImplementation(async () => {
      throw new ApiError({ status: 400, code: "VALIDATION_ERROR", message: "Gambar harus JPEG, PNG, atau WebP" });
    });
    const onChange = vi.fn();
    render(<ImagePicker label="Gambar" value={null} onChange={onChange} />);
    pick(new File(["x"], "a.gif", { type: "image/gif" }));

    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Gambar harus JPEG, PNG, atau WebP"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("previews the image and can remove it", () => {
    const onChange = vi.fn();
    render(<ImagePicker label="Gambar" value="/uploads/a.png" onChange={onChange} />);

    expect(screen.getByRole("img", { name: "Pratinjau gambar" }).getAttribute("src")).toContain("a.png");
    fireEvent.click(screen.getByRole("button", { name: "Hapus gambar" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("names the remove button as asked", () => {
    const onChange = vi.fn();
    render(<ImagePicker label="Foto" value="/uploads/a.png" removeLabel="Hapus foto" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Hapus foto" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
