export function LoadingSpinner() {
  return (
    <div role="status" className="flex h-64 w-full items-center justify-center">
      <div
        className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"
        aria-hidden="true"
      ></div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
