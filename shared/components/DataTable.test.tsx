// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable } from "./DataTable";

type Row = { id: string; name: string };
const COLUMNS = [{ header: "Nama", cell: (row: Row) => row.name }];
const getRowKey = (row: Row) => row.id;

describe("DataTable", () => {
  afterEach(cleanup);

  it("renders headers and rows", () => {
    render(<DataTable columns={COLUMNS} rows={[{ id: "1", name: "Kasih" }]} getRowKey={getRowKey} />);
    expect(screen.getByText("Nama")).toBeTruthy();
    expect(screen.getByText("Kasih")).toBeTruthy();
  });

  it("shows the empty message", () => {
    render(<DataTable columns={COLUMNS} rows={[]} getRowKey={getRowKey} emptyMessage="Kosong" />);
    expect(screen.getByText("Kosong")).toBeTruthy();
  });

  it("calls onSearch from the search input", () => {
    const onSearch = vi.fn();
    render(<DataTable columns={COLUMNS} rows={[]} getRowKey={getRowKey} search={{ value: "", onSearch }} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "natal" } });
    expect(onSearch).toHaveBeenCalledWith("natal");
  });

  it("pages forward and disables the edge buttons", () => {
    const onPageChange = vi.fn();
    const pagination = { meta: { page: 1, pageSize: 20, total: 21 }, onPageChange };
    render(<DataTable columns={COLUMNS} rows={[]} getRowKey={getRowKey} pagination={pagination} />);
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
