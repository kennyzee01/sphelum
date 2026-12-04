/**
 * The enquiry as an email, opened in the visitor's own mail app (mailto:). Nothing is sent
 * from the site: the visitor reviews the prepared message and presses Send themselves.
 */

import { intents, labelOf, services, stages, timelines } from './content';
import type { Answers } from './EnquiryFlow';

export const ENQUIRY_EMAIL = 'kennypelumi22@gmail.com';

/** The kind of enquiry, by the first service chosen, for the subject line. */
const area: Record<string, string> = {
  product: 'Product Design',
  'web-design': 'Website',
  'web-dev': 'Website',
  branding: 'Branding',
  direction: 'Creative Direction',
  marketing: 'Digital Marketing',
};

/** The chosen services, in the list's order, "Other" spelled out when it was. */
function chosenServices(a: Answers): string[] {
  if (a.intent === 'other') return [];
  return services
    .filter((s) => a.services.includes(s.id))
    .map((s) => (s.id === 'other' ? (a.otherService.trim() ? `Other: ${a.otherService.trim()}` : 'Other') : s.label));
}

export function enquirySubject(a: Answers): string {
  const chosen = chosenServices(a);
  const first = services.find((s) => a.services.includes(s.id) && area[s.id]);
  const kind =
    a.intent === 'collaboration' ? 'Collaboration Enquiry' : a.intent === 'other' || !first ? 'New Enquiry' : `New ${area[first.id]} Enquiry`;
  const detail = chosen.length > 2 ? `${chosen.slice(0, 2).join(', ')} +${chosen.length - 2} more` : chosen.join(', ');
  const from = a.company.trim() || a.name.trim();
  return [kind, detail || 'Sphelum'].join(' — ') + (from ? ` · ${from}` : '');
}

export function enquiryBody(a: Answers): string {
  const chosen = chosenServices(a);
  const block = (title: string, text: string) => (text ? [title.toUpperCase(), text, ''] : []);
  return [
    'New enquiry from the Sphelum website',
    '',
    'CLIENT',
    `Name: ${a.name.trim()}`,
    `Email: ${a.email.trim()}`,
    ...(a.company.trim() ? [`Company: ${a.company.trim()}`] : []),
    '',
    ...block('What brings them here', labelOf(intents, a.intent)),
    ...block('What we’re working on', chosen.map((s) => `- ${s}`).join('\n')),
    ...block('Project description', a.description.trim()),
    ...block('Where they are with it', a.stage ? labelOf(stages, a.stage) : ''),
    ...block('Timeline', a.timeline ? labelOf(timelines, a.timeline) : ''),
  ]
    .join('\n')
    .trim();
}

/** The mailto: link, every part encoded; line breaks as CRLF, as mail expects. */
export function enquiryMailto(a: Answers): string {
  const encode = (s: string) => encodeURIComponent(s.replace(/\r?\n/g, '\r\n'));
  return `mailto:${ENQUIRY_EMAIL}?subject=${encode(enquirySubject(a))}&body=${encode(enquiryBody(a))}`;
}
