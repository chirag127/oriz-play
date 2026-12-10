import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found | Oriz Play',
  description: 'This page does not exist. Pick one of the free games instead.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">This page does not exist. Try one of these instead:</p>
      <ul className="mt-6 grid gap-2">
        <li>
          <Link className="font-medium hover:underline" href="/">
            All games
          </Link>
        </li>
        <li>
          <Link className="font-medium hover:underline" href="/daily-word/">
            Daily Word
          </Link>
        </li>
        <li>
          <Link className="font-medium hover:underline" href="/sudoku/">
            Sudoku
          </Link>
        </li>
      </ul>
    </>
  );
}
