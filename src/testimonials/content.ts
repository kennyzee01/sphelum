/**
 * Testimonials: real, approved client feedback.
 *
 * To add or replace one: set `quote`, `name`, `role` and `company` (any of the last three may be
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
    id: 'noma',
    kind: 'Client',
    featured: true,
    quote:
      'Working with Pelumi brought a different level of clarity to our product. He understood what we were trying to achieve and translated our ideas into an experience that felt intuitive, thoughtful and genuinely useful. His attention to detail made a noticeable difference.',
    role: 'Founder',
    company: 'NOMA',
    avatar: { src: '/media/testimonials/noma.webp', alt: 'Founder, NOMA' },
    placeholder: false,
  },
  {
    id: 'bright-farms',
    kind: 'Client',
    quote:
      'Pelumi has a great eye for design and understands that branding goes beyond making things look good. He was able to capture the personality of our business and translate it into a visual identity that feels distinctive, consistent and memorable.',
    role: 'Co-founder',
    company: 'Bright Farms',
    avatar: { src: '/media/testimonials/bright-farms.webp', alt: 'Co-founder, Bright Farms' },
    placeholder: false,
  },
  {
    id: 'gks',
    kind: 'Client',
    quote:
      'What stood out to me was Pelumi’s ability to combine design with functionality. He didn’t just focus on the appearance of the website; he paid attention to how everything worked together. The result was a polished digital experience that represented our business beautifully.',
    role: 'Founder',
    company: 'GKS',
    avatar: { src: '/media/testimonials/gks.webp', alt: 'Founder, GKS' },
    placeholder: false,
  },
  {
    id: 'aurel-technologies',
    kind: 'Client',
    quote:
      'Pelumi brings more than technical skills to a project. He’s thoughtful, resourceful and genuinely interested in solving the problem behind the brief. Communication was smooth throughout, and he consistently brought ideas that made the final outcome better.',
    name: 'Charity Temidayo',
    company: 'Aurel Technologies',
    avatar: { src: '/media/testimonials/aurel-technologies.webp', alt: 'Charity Temidayo' },
    placeholder: false,
  },
];

export const testimonialsIntro = {
  eyebrow: 'Player 2 has something to say',
  /** The headline, word for word, broken into its lines. */
  title: ['Good games', 'are better with', 'great people.'],
};
