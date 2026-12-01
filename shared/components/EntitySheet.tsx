import type { ReactNode } from "react";
import { Button } from "@/shared/components/ui/button";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";

type EntitySheetProps = {
  isOpen: boolean;
  title: string;
  isSaving?: boolean;
  onClose: () => void;
  onSubmit: () => void;
  children?: ReactNode;
};

export function EntitySheet({ isOpen, title, isSaving = false, onClose, onSubmit, children }: EntitySheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <div className="flex flex-col gap-4 px-4">{children}</div>
          <SheetFooter>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Menyimpan…" : "Simpan"}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
