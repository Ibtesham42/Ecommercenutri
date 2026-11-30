import type { SVGProps } from "react";

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function YoutubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
    </svg>
  );
}

function Stroke({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function WhatsappIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Stroke {...props}>
      <path d="M3.5 20.5 5 16.3A8.5 8.5 0 1 1 8 19.2z" />
      <path d="M9 9.2c0 3 2.8 5.8 5.8 5.8l1.2-1.4-1.9-1-1 .8a4 4 0 0 1-2.5-2.5l.8-1-1-1.9z" strokeWidth={1.6} />
    </Stroke>
  );
}

export function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Stroke {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </Stroke>
  );
}

export function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Stroke {...props}>
      <path d="M4 4l16 16M20 4 4 20" />
    </Stroke>
  );
}

export function ThreadsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Stroke {...props}>
      <path d="M16.5 11.2c-.4-2.6-2.1-3.9-4.5-3.9-2.8 0-4.6 2-4.6 4.7s1.8 4.7 4.6 4.7c2 0 3.4-1 3.4-2.6 0-1.7-1.6-2.4-3.4-2.4-1.6 0-2.6.7-2.6 1.6" />
      <path d="M12 21.5c-5.2 0-9-3.6-9-9.5s3.8-9.5 9-9.5c4.4 0 7.5 2.4 8.6 6.4" />
    </Stroke>
  );
}

export function PinterestIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Stroke {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M10.5 21.5 12.6 13M9.5 12.5C8.6 9.2 10.6 6.5 13.5 6.5c2.4 0 4 1.7 4 4 0 2.8-1.5 4.8-3.5 4.8-1.2 0-1.9-.9-1.6-2" />
    </Stroke>
  );
}

export function TelegramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Stroke {...props}>
      <path d="M21.5 3.5 2.5 10.8l6.6 2.4 2.4 6.8 3.2-4.4 4.9 3.6z" />
      <path d="m9.1 13.2 8.2-6.1" />
    </Stroke>
  );
}

export function LinkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Stroke {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
    </Stroke>
  );
}

const PLATFORM_ICONS = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  youtube: YoutubeIcon,
  whatsapp: WhatsappIcon,
  linkedin: LinkedinIcon,
  x: XIcon,
  threads: ThreadsIcon,
  pinterest: PinterestIcon,
  telegram: TelegramIcon,
  other: LinkIcon,
} as const;

/** One consistent stroke icon per social platform key (see lib/social-links.ts). */
export function SocialIcon({ platform, ...props }: { platform: keyof typeof PLATFORM_ICONS } & SVGProps<SVGSVGElement>) {
  const Icon = PLATFORM_ICONS[platform] ?? LinkIcon;
  return <Icon {...props} />;
}
