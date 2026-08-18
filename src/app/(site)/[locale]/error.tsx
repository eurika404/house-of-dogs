"use client";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container-site flex flex-col items-center py-24 text-center">
      <p className="font-display text-6xl font-bold text-red-300">!</p>
      <h1 className="mt-4 font-display text-2xl font-bold">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-stone-600">
        An unexpected error occurred. Please try again.
      </p>
      <button onClick={reset} className="btn-primary mt-8">
        Try again
      </button>
    </div>
  );
}
