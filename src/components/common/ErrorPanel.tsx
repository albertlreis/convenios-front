import { ErrorState } from "@/components/patterns/ErrorState";

export function ErrorPanel({ title, detail }: { title: string; detail?: string }) {
  return <ErrorState compact description={detail} title={title} />;
}
