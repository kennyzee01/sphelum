/**
 * Testimonials: every entry here is a PLACEHOLDER. No real person, company or statement
 * is represented. Replace each one with real, approved feedback.
 *
 * To replace one: set `quote`, `name`, `role` and `company` (any of the last three may be
 * left out; the attribution closes up around what is there), add `avatar` when there is
 * an approved photograph (otherwise a neutral tile is shown), and set `placeholder: false`.
 * The first entry with `featured: true` is set large; the rest follow in a row of up to three.
 */

export type TestimonialKind = 'Client' | 'Collaborator' | 'Recommendation' | 'Feedback';

export interface Testimonial {
  id: string;
  kind: TestimonialKind;
  quote: string;
  name?: string;
  role?: string;
  company?: string;
  avatar?: { src: string; alt: string };
  featured?: boolean;
  /** Placeholder copy, flagged as such on the page. */
  placeholder: boolean;
}

export const testimonials: Testimonial[] = [
  {
    id: 'placeholder-1',
    kind: 'Client',
    featured: true,
    quote:
      '[Testimonial placeholder] A longer statement from a client about working together: the problem they brought, how the process felt, and what changed once the work was live.',
    name: '[Client name]',
    role: '[Role]',
    company: '[Company]',
    placeholder: true,
  },
  {
    id: 'placeholder-2',
    kind: 'Collaborator',
    quote: '[Testimonial placeholder] Two or three sentences from a collaborator about what it was like to build something together.',
    name: '[Collaborator name]',
    role: '[Role / Company]',
    placeholder: true,
  },
  {
    id: 'placeholder-3',
    kind: 'Recommendation',
    quote: '[Testimonial placeholder] A short professional recommendation, in the recommender’s own words.',
    name: '[Name]',
    role: '[Role / Company]',
    placeholder: true,
  },
  {
    id: 'placeholder-4',
    kind: 'Feedback',
    quote: '[Testimonial placeholder] One line of feedback.',
    name: '[Name]',
    placeholder: true,
  },
];

export const testimonialsIntro = {
  eyebrow: 'Player 2 has something to say',
  /** The headline, word for word, broken into its lines. */
  title: ['Good games', 'are better with', 'great people.'],
};
