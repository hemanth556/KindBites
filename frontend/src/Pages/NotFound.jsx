import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg p-8 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link className="mt-4 inline-block text-green-700 underline" to="/">Go to the home page</Link>
    </main>
  );
}
