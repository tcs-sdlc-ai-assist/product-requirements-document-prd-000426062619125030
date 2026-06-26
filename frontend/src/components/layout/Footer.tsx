export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-foreground-muted">
          &copy; {year} Blog Platform. Built with React &amp; Express.
        </p>
      </div>
    </footer>
  );
}
