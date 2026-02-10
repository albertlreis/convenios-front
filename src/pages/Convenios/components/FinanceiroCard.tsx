import { useFinanceiroByConvenio } from "@/api/hooks/convenios";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function FinanceiroCard({ convenioId }: { convenioId: number }) {
  const { data, isLoading } = useFinanceiroByConvenio(convenioId);

  if (isLoading) {
    return <Skeleton className="h-24 w-full" />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Financeiro (SQL Server)</CardTitle>
      </CardHeader>

      {data?.warning ? (
        <p className="text-sm text-amber-700">{data.warning}</p>
      ) : data?.data ? (
        <pre className="overflow-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(data.data, null, 2)}</pre>
      ) : (
        <p className="text-sm text-muted-foreground">Sem dados financeiros para o PI.</p>
      )}
    </Card>
  );
}