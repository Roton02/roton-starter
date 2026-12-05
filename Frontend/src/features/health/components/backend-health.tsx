'use client';

import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from '@/components/ui';
import { useGetHealthQuery } from '../health-api';

export function BackendHealth() {
  const { data, error, isLoading, refetch, isFetching } = useGetHealthQuery();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Backend</CardTitle>
        <CardDescription>Live status of the Express API</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {isLoading ? (
          <Skeleton className="h-6 w-40" aria-label="Checking backend" />
        ) : error ? (
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="danger">Offline</Badge>
            <span className="text-sm text-muted-foreground">The backend is unreachable.</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success">Connected</Badge>
            <span className="text-sm text-muted-foreground">{data?.message}</span>
          </div>
        )}
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="w-fit text-sm font-medium underline underline-offset-4 disabled:opacity-50"
        >
          {isFetching ? 'Checking…' : 'Check again'}
        </button>
      </CardContent>
    </Card>
  );
}
