import type { SVGProps } from "react";

/**
 * Brand icons. lucide-react dropped its brand icons in v1, so these keep the
 * exact shapes the site used from lucide 0.x (same 24px grid and stroke).
 */
type IconProps = SVGProps<SVGSVGElement>;

function Outline({ children, ...props }: IconProps) {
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
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function Instagram(props: IconProps) {
  return (
    <Outline {...props}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </Outline>
  );
}

export function Facebook(props: IconProps) {
  return (
    <Outline {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </Outline>
  );
}

/** SoundCloud: a cloud with the brand's vertical bars on its left. */
export function SoundCloud(props: IconProps) {
  return (
    <Outline {...props}>
      <path d="M11 8.5a5 5 0 0 1 9 3 3 3 0 0 1-1 5.5H11z" />
      <line x1="8" x2="8" y1="10" y2="17" />
      <line x1="5" x2="5" y1="12" y2="17" />
      <line x1="2" x2="2" y1="14" y2="17" />
    </Outline>
  );
}
