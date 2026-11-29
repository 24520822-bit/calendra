import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-app-background p-6 text-center">
      <h1 className="text-6xl font-bold text-brand">404</h1>

      <h2 className="text-xl font-semibold">Page not found</h2>

      <p className="text-slate-500">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="rounded-lg bg-brand px-4 py-2 text-white hover:bg-brand-hover"
      >
        Back to home
      </Link>
    </main>
  );
}
