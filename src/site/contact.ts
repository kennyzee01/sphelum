/**
 * Contact details, links and status, shared by the Contact section and the footer.
 *
 * The email, the social profiles and the availability are Pelumi's own. An empty social
 * `href` is flagged in development and left out of the built site; set `availability` to
 * `null` to take the footer's status away.
 */

export let email = 'Kennypelumi22@gmail.com';

/** The footer's Email link: a ready-written first message for the visitor to finish. */
export const emailDraft = {
  subject: 'Let’s Build Something Great Together',
  body: [
    'Hi Pelumi,',
    '',
    'I came across your portfolio and would love to discuss a potential project or collaboration with you.',
    '',
    'I’d love to share more details and explore how we could work together.',
    '',
    'Looking forward to hearing from you.',
    '',
    'Best regards,',
    '[Your Name]',
  ].join('\r\n'),
};

/** A mailto: link with every part percent-encoded (spaces as %20, line breaks as %0D%0A). */
export const mailto = (draft?: { subject: string; body: string }) =>
  `mailto:${email}${draft ? `?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}` : ''}`;

export interface SocialLink {
  label: string;
  /** Empty until the real profile URL is added. */
  href: string;
}

export const socials: SocialLink[] = [
  { label: 'X', href: 'https://x.com/pelumi_olaniran' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/pelumi-kehinde-olaniran-gmnse-0aa9681a4' },
  { label: 'Instagram', href: 'https://www.instagram.com/sphelum_/' },
];

/** The footer's availability status: a short status line and a line beneath it. */
export let availability: { status: string; line: string } | null = {
  status: 'Open for new projects',
  line: 'Got something worth building? I’m listening.',
};

/** A navigation item: a section's heading id, or a URL (http..., mailto:, or a path such as /work/aura). */
export interface NavLink {
  label: string;
  target: string;
  external?: boolean;
}

export const isUrl = (target: string) => /^(https?:|mailto:|\/)/.test(target);

/** The site's destinations: each points at a section's heading. */
export const navigation: NavLink[] = [
  { label: 'Work', target: 'journey-title' },
  { label: 'Expertise', target: 'powerups-title' },
  { label: 'Testimonials', target: 'testimonials-title' },
  { label: 'Contact', target: 'contact-title' },
];

/** The sections the site navigation links to, by their heading ids. */
export const sections: NavLink[] = [
  { label: 'About', target: 'wall-title' },
  { label: 'Works', target: 'journey-title' },
  { label: 'Expertise', target: 'powerups-title' },
  { label: 'Testimonials', target: 'testimonials-title' },
  { label: 'Contact', target: 'contact-title' },
];

export let owner = 'Pelumi Kehinde';

/** The CMS's contact settings (src/cms/apply.ts): replaces the values above in place. */
export function setContact(next: { email: string; owner: string; availability: typeof availability }) {
  email = next.email;
  owner = next.owner;
  availability = next.availability;
}

/** Placeholders show in development only, flagged, so they can't be mistaken for real details. */
export const showPlaceholders = import.meta.env.DEV;

/** Scrolls to the section a heading belongs to (its top, where its story begins). */
export function goToSection(id: string, smooth: boolean) {
  const heading = document.getElementById(id);
  const section = heading?.closest('section') ?? heading;
  if (!section) return;
  window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY, behavior: smooth ? 'smooth' : 'auto' });
}
