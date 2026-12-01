import { Button } from "@/shared/components/ui/button";

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3">
      <p className="text-destructive">{message}</p>
      <Button onClick={onRetry}>Coba lagi</Button>
    </div>
  );
}
