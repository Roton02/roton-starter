import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">Page not found</h1>
      <Link href="/" className="text-sm font-medium underline">
        Go home
      </Link>
    </div>
  );
}
