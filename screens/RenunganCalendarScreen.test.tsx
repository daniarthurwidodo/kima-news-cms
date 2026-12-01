// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RenunganCalendarScreen } from "./RenunganCalendarScreen";

describe("RenunganCalendarScreen", () => {
  afterEach(cleanup);

  it("shows the current month in Indonesian with Monday first", () => {
    render(<RenunganCalendarScreen today="2026-12-01" />);
    expect(screen.getByText("Desember 2026")).toBeTruthy();
    expect(screen.getAllByRole("columnheader", { hidden: true })[0].getAttribute("aria-label")).toBe("Senin");
  });

  it("selects today by default and shows its date", () => {
    render(<RenunganCalendarScreen today="2026-12-01" />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Selasa, 1 Desember 2026");
  });

  it("shows the date that was clicked", () => {
    render(<RenunganCalendarScreen today="2026-12-01" />);
    fireEvent.click(screen.getByRole("button", { name: /15 Desember 2026/ }));
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Selasa, 15 Desember 2026");
  });

  it("moves to the next month", () => {
    render(<RenunganCalendarScreen today="2026-12-01" />);
    fireEvent.click(screen.getByRole("button", { name: "Bulan berikutnya" }));
    expect(screen.getByText("Januari 2027")).toBeTruthy();
  });
});
