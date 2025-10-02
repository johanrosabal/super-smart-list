import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <path d="m10.4 12.6 1.6 1.6 2.6-2.6" />
      <path d="m10.4 17.6 1.6 1.6 2.6-2.6" />
      <path d="M17.5 2.5a2.121 2.121 0 0 1 3 3L13 13l-4 1 1-4Z" />
    </svg>
  );
}
