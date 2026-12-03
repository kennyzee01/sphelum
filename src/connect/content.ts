/**
 * Let's connect: the words, questions and choices of the contact experience.
 *
 * Every choice has an `id` the experience and the server rely on (server/enquiry.ts reads
 * the same ids to label the email). Labels can be rewritten freely; keep the ids.
 */

export interface Choice {
  id: string;
  label: string;
}

export let CALENDLY_URL = 'https://calendly.com/kennypelumi22/30min';

/** From the CMS's contact settings (src/cms/apply.ts). */
export const setCalendlyUrl = (url: string) => void (CALENDLY_URL = url);

export const intro = {
  eyebrow: 'Let’s connect',
  headline: 'Every good thing starts somewhere.',
  text: 'Have an idea, a project or just something worth discussing? I’d love to hear about it.',
  call: { title: 'Book a call', text: 'Already have something in mind? Let’s talk.', meta: '30 minutes · Calendly' },
  project: {
    title: 'Tell me about your project',
    text: 'Share a little about what you’re working on, and let’s explore what’s possible.',
    meta: '7 short steps · about 2 minutes',
  },
};

export const intents: Choice[] = [
  { id: 'project', label: 'I have a project.' },
  { id: 'design', label: 'I need design help.' },
  { id: 'engineering', label: 'I need engineering services.' },
  { id: 'collaboration', label: 'I’m exploring a collaboration.' },
  { id: 'idea', label: 'I have an idea.' },
  { id: 'other', label: 'Something else.' },
];

export const services: Choice[] = [
  { id: 'product', label: 'Product Design / UI/UX' },
  { id: 'web-design', label: 'Website Design' },
  { id: 'web-dev', label: 'Website Development' },
  { id: 'branding', label: 'Branding & Visual Identity' },
  { id: 'direction', label: 'Creative Direction' },
  { id: 'marketing', label: 'Digital Marketing' },
  { id: 'electrical', label: 'Electrical Engineering' },
  { id: 'other', label: 'Other' },
];

/**
 * The services to put first for an intent, in order, marked as suggested. Everything
 * else still follows, so nothing is ever out of reach.
 */
export const suggestedServices: Record<string, string[]> = {
  engineering: ['electrical'],
  design: ['product', 'web-design', 'branding', 'direction'],
  project: ['product', 'web-design', 'web-dev'],
  idea: ['product', 'branding', 'direction'],
};

export const stages: Choice[] = [
  { id: 'idea', label: 'Just an idea.' },
  { id: 'planning', label: 'Planning and figuring things out.' },
  { id: 'building', label: 'Already building.' },
  { id: 'existing', label: 'An existing product or business.' },
  { id: 'improving', label: 'Looking to improve something.' },
];

export const timelines: Choice[] = [
  { id: 'asap', label: 'As soon as possible.' },
  { id: '1-3', label: 'Within 1–3 months.' },
  { id: '3-6', label: 'Within 3–6 months.' },
  { id: 'exploring', label: 'Just exploring for now.' },
];

export const steps = {
  intent: { title: 'What brings you here?', text: 'Let’s start with what you have in mind.' },
  services: { title: 'What are we working on?', text: 'Choose all that apply.' },
  description: {
    title: 'Tell me a little about it.',
    text: 'What are you trying to build, improve or solve?',
    placeholder: 'Give me the big picture. What’s the idea, the challenge or the opportunity?',
  },
  stage: { title: 'Where are you with it?', text: 'So I understand where you’re starting from.' },
  timeline: { title: 'When are you looking to get started?', text: 'A rough sense is plenty.' },
  about: { title: 'Who am I speaking with?', text: 'So I know who to reply to.' },
  review: { title: 'Let’s make sure we got everything right.', text: 'Change anything before it goes.' },
};

export const sent = {
  headline: 'Well, this is a good start.',
  text: 'Your message is on its way. I’ll take a look and get back to you.',
};

export const labelOf = (list: Choice[], id: string) => list.find((c) => c.id === id)?.label ?? id;
