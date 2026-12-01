import { PageHeader } from "@/shared/components/PageHeader";

export function ComingSoonScreen({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <p className="text-muted-foreground">Segera hadir.</p>
    </>
  );
}
