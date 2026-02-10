export function ErrorPanel({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
      <p className="font-semibold">{title}</p>
      {detail ? <p className="mt-1 text-xs">{detail}</p> : null}
    </div>
  );
}