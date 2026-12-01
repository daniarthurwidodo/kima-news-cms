import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import * as repository from "./../data/resourceRepository";
import * as service from "./resourceService";

vi.mock("@/features/resources/data/resourceRepository", () => ({
  findPage: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
}));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const INPUT = {
  type: "warta" as const,
  judul: "Warta Natal",
  tanggal: "2026-12-01",
  youtubeUrl: "https://youtu.be/abc123XYZ_-",
};
const ROW = {
  id: "1", type: "warta" as const, judul: "Warta Natal", tanggal: "2026-12-01",
  youtubeUrl: "https://youtu.be/abc123XYZ_-", thumbnailUrl: "https://i.ytimg.com/vi/abc123XYZ_-/hqdefault.jpg",
};

describe("resourceService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(repository.findPage).mockResolvedValue({ items: [ROW], total: 45 });
    vi.mocked(repository.insert).mockResolvedValue(ROW);
    vi.mocked(repository.update).mockResolvedValue(ROW);
    vi.mocked(repository.softDelete).mockResolvedValue(true);
  });

  it("lists one type with its page meta", async () => {
    await expect(service.listResources({ type: "warta", page: "2", pageSize: "20" })).resolves.toEqual({
      items: [ROW],
      meta: { page: 2, pageSize: 20, total: 45 },
    });
    expect(repository.findPage).toHaveBeenCalledWith({ type: "warta", search: undefined, page: 2, pageSize: 20 });
  });

  it("passes the search text on", async () => {
    await service.listResources({ type: "kotbah", q: "natal" });
    expect(repository.findPage).toHaveBeenCalledWith({ type: "kotbah", search: "natal", page: 1, pageSize: 20 });
  });

  it.each([{}, { type: "foo" }])("rejects the query %o", async (query) => {
    await expect(service.listResources(query)).rejects.toBeInstanceOf(ValidationError);
    expect(repository.findPage).not.toHaveBeenCalled();
  });

  it("creates a resource and logs it", async () => {
    await expect(service.createResource(INPUT)).resolves.toEqual(ROW);
    expect(repository.insert).toHaveBeenCalledWith(INPUT);
  });

  it("answers 400 with a field error for a non-YouTube link", async () => {
    const error = await service.createResource({ ...INPUT, youtubeUrl: "https://vimeo.com/1" }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fields).toEqual({ youtubeUrl: "Link harus video YouTube" });
    expect(repository.insert).not.toHaveBeenCalled();
  });

  it("answers 400 for an unknown type", async () => {
    await expect(service.createResource({ ...INPUT, type: "lain" })).rejects.toBeInstanceOf(ValidationError);
  });

  it("updates an existing resource", async () => {
    await expect(service.updateResource("1", INPUT)).resolves.toEqual(ROW);
    expect(repository.update).toHaveBeenCalledWith("1", INPUT);
  });

  it("answers 404 when the resource to update is gone", async () => {
    vi.mocked(repository.update).mockResolvedValue(null);
    await expect(service.updateResource("1", INPUT)).rejects.toBeInstanceOf(NotFoundError);
  });

  it.each(["abc", "-1", "1".repeat(19)])("rejects the id %s", async (id) => {
    await expect(service.deleteResource(id)).rejects.toBeInstanceOf(ValidationError);
  });

  it("deletes softly and reports unknown ids", async () => {
    await service.deleteResource("1");
    expect(repository.softDelete).toHaveBeenCalledWith("1");

    vi.mocked(repository.softDelete).mockResolvedValue(false);
    await expect(service.deleteResource("1")).rejects.toBeInstanceOf(NotFoundError);
  });
});
