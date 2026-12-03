/**
 * Media a case study has a place for but may not have yet: one entry per slot, keyed
 * `<slug>/<id>`. A page shows a slot only once it has a file (`src`); until then the slot is
 * left out of the page entirely, or shows its finished still where it has one. Nothing here is
 * shown to visitors except `label` and `duration`. Filling `src` (by hand now, from an admin
 * dashboard later) is all it takes to bring the video onto its page.
 *
 * `spec` is the brief for the file, for whoever supplies it.
 */

export interface VideoSlot {
  /** What the video shows: its caption and accessible name. */
  label: string;
  /** For example '0:45'. */
  duration?: string;
  /** Path under /public, once the file exists. */
  src?: string;
  /** The file has a soundtrack: the film gets a sound control. */
  sound?: boolean;
  spec: string;
}

const prototype = (save: string) =>
  `A screen recording of the Figma prototype: MP4 (H.264), 1920×1080 or a 9:16 phone recording, up to 60 seconds, no sound needed. Save as public/media/cases/${save}.`;
const site = (what: string, save: string) =>
  `A screen recording scrolling ${what}: MP4 (H.264), 1920×1080, up to 60 seconds, no sound needed. Save as public/media/cases/${save}.`;

export const videoSlots: Record<string, VideoSlot> = {
  'grouby/prototype': {
    label: 'The clickable prototype, covering the whole app.',
    spec: 'A screen recording of the Figma prototype being clicked through: MP4 (H.264), 1920×1080, up to 60 seconds, no sound needed. Save as public/media/cases/grouby/prototype.mp4.',
  },
  'passpadi/prototype': {
    label: 'A walkthrough of the prototype, from uploading notes to taking a timed exam.',
    spec: prototype('passpadi/prototype.mp4'),
  },
  'homiez/prototype': {
    label: 'A walkthrough of the prototype, from onboarding and preferences to a match and a first message.',
    spec: prototype('homiez/prototype.mp4'),
  },
  'suresay/prototype': {
    label: 'A walkthrough of the app, from reading and questioning reviews to writing and verifying one.',
    spec: prototype('suresay/prototype.mp4'),
  },
  'athletiq/prototype': {
    label: 'A walkthrough of the prototype, from onboarding to a day’s workout, meals and schedule.',
    spec: prototype('athletiq/prototype.mp4'),
  },
  'newcly/site': {
    label: 'A scroll-through of the Newcly website, from the hero to the contact form.',
    spec: site('the full home page in Figma or the browser', 'newcly/site.mp4'),
  },
  'urban-threads/site': {
    label: 'A scroll-through of the store, from the drop to the product grid.',
    spec: site('the home and product pages', 'urban-threads/site.mp4'),
  },
  'ag-luxury/site': {
    label: 'A walkthrough of the website, from the hero through the gallery and facilities.',
    spec: site('the full homepage', 'ag-luxury/site.mp4'),
  },
};
