import type { RuleDefinition } from '../types';

export const RULES_LIBRARY: Record<string, RuleDefinition> = {
  'image-alt': {
    ruleId: 'image-alt',
    title: 'Images must have alternative text',
    severity: 'critical',
    wcagCriterion: '1.1.1',
    wcagLevel: 'A',
    wcagTitle: 'Non-text Content',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/image-alt',
    category: 'Images',
    whatItIs:
      'One or more <img> elements do not provide an alternative text description using the alt attribute.',
    whyItMatters:
      'Screen readers read the alt attribute aloud so non-sighted visitors understand what an image communicates. Without it, assistive tools often read out raw filenames or skip important product and instructional visuals.',
    whoIsAffected: [
      'People who are blind or have low vision using screen readers',
      'Users on slow connections where images fail to load',
      'Search engines and text-only browsing tools',
    ],
    solutionSummary:
      'Add a concise, meaningful alt attribute describing the purpose of informative images, or an empty alt="" for purely decorative graphics.',
    recommendedSteps: [
      'Describe what the image communicates in context rather than writing "image of".',
      'If the image is strictly decorative, set alt="" so screen readers safely ignore it.',
      'For linked images, describe the link destination or action instead of the visual style.',
    ],
    beforeHtml: `<img src="/media/product-bag.jpg">`,
    afterHtml: `<img src="/media/product-bag.jpg" alt="Black leather crossbody handbag with brass clasp">`,
  },
  'color-contrast': {
    ruleId: 'color-contrast',
    title: 'Elements must meet minimum color contrast ratio',
    severity: 'serious',
    wcagCriterion: '1.4.3',
    wcagLevel: 'AA',
    wcagTitle: 'Contrast (Minimum)',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/color-contrast',
    category: 'Contrast',
    whatItIs:
      'Text color and background color on the affected elements do not achieve at least a 4.5:1 contrast ratio (or 3:1 for large text >= 18pt / 14pt bold).',
    whyItMatters:
      'Low-contrast text fades into the background for readers with low vision, color vision deficiency, or anyone viewing a screen outdoors in bright sunlight.',
    whoIsAffected: [
      'People with low vision or age-related vision changes',
      'People with color vision deficiencies',
      'Mobile users in bright ambient light',
    ],
    solutionSummary:
      'Darken foreground text or lighten the surface background until the measured luminance contrast reaches at least 4.5:1.',
    recommendedSteps: [
      'Use a contrast checker to verify both resting and hover/focus states.',
      'Avoid light gray placeholder text (#9ca3af) on white surfaces; prefer #475569 or darker.',
      'Ensure text overlaid on photography sits over a solid surface or dark gradient scrim.',
    ],
    beforeHtml: `<p style="color: #94a3b8; background: #ffffff;">
  Renew your library pass online.
</p>`,
    afterHtml: `<p style="color: #475569; background: #ffffff;">
  Renew your library pass online.
</p>`,
  },
  label: {
    ruleId: 'label',
    title: 'Form elements must have associated labels',
    severity: 'critical',
    wcagCriterion: '1.3.1',
    wcagLevel: 'A',
    wcagTitle: 'Info and Relationships',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/label',
    category: 'Forms',
    whatItIs:
      'A form input, select menu, or textarea lacks a programmatically associated <label> element or accessible naming attribute.',
    whyItMatters:
      'Visual placeholder text disappears when a user starts typing and is not reliably announced as the field label. Without an explicit label, users may not know what information is requested.',
    whoIsAffected: [
      'Screen reader users navigating forms by input field',
      'Users with cognitive or memory impairments who rely on persistent labels',
      'Voice control users who speak field labels to focus inputs',
    ],
    solutionSummary:
      'Connect every visible <label> element to its input using matching for and id attributes.',
    recommendedSteps: [
      'Keep labels visible above or beside fields instead of relying on placeholders.',
      'Use unique id values on every form control and match them in <label for="...">.',
      'Keep related radio buttons or checkboxes inside a <fieldset> with a <legend>.',
    ],
    beforeHtml: `<input type="email" placeholder="Email address" class="field">`,
    afterHtml: `<label for="subscriber-email">Email address</label>
<input id="subscriber-email" type="email" autocomplete="email" class="field">`,
  },
  'button-name': {
    ruleId: 'button-name',
    title: 'Buttons must have discernible text',
    severity: 'critical',
    wcagCriterion: '4.1.2',
    wcagLevel: 'A',
    wcagTitle: 'Name, Role, Value',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/button-name',
    category: 'Navigation',
    whatItIs:
      'An interactive <button> element renders an icon only without visible text, an aria-label, or a visually hidden text alternative.',
    whyItMatters:
      'Screen readers announce icon-only buttons simply as "button", leaving users guessing whether clicking submits a form, opens settings, or deletes data.',
    whoIsAffected: [
      'Screen reader users relying on accessible button names',
      'Speech-recognition users activating controls by name',
    ],
    solutionSummary:
      'Provide visible text whenever space permits, or add a concise aria-label describing the action and hide decorative SVGs with aria-hidden="true".',
    recommendedSteps: [
      'Prefer short visible labels alongside icons when layout space allows.',
      'For compact icon buttons, add aria-label="Close dialog" or aria-label="Search catalog".',
      'Set aria-hidden="true" on inline SVG icons so assistive tech skips raw path metadata.',
    ],
    beforeHtml: `<button type="button" class="icon-btn">
  <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
</button>`,
    afterHtml: `<button type="button" class="icon-btn" aria-label="Close dialog">
  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
</button>`,
  },
  'link-name': {
    ruleId: 'link-name',
    title: 'Links must have discernible and meaningful text',
    severity: 'serious',
    wcagCriterion: '2.4.4',
    wcagLevel: 'A',
    wcagTitle: 'Link Purpose (In Context)',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/link-name',
    category: 'Navigation',
    whatItIs:
      'An anchor link has no accessible name, or wraps an image without alt text.',
    whyItMatters:
      'People using screen readers often jump between links in a list. Empty or unlabeled links appear as raw URLs or "link" with no destination clue.',
    whoIsAffected: [
      'Screen reader users browsing via the links list shortcut',
      'Keyboard-only users tabbing through interactive items',
    ],
    solutionSummary:
      'Ensure every <a> element contains meaningful text describing where the link leads.',
    recommendedSteps: [
      'Replace empty icon anchors with clear text or an aria-label.',
      'Avoid vague labels like "click here" or "read more" when multiple links share a page.',
      'If a link wraps only an image, write the destination in the image alt attribute.',
    ],
    beforeHtml: `<a href="/reports/annual-2026.pdf" class="card-link">
  <img src="/icons/pdf.svg">
</a>`,
    afterHtml: `<a href="/reports/annual-2026.pdf" class="card-link">
  <img src="/icons/pdf.svg" alt="">
  <span>Download 2026 Annual Report (PDF)</span>
</a>`,
  },
  'aria-valid-attr-value': {
    ruleId: 'aria-valid-attr-value',
    title: 'ARIA attributes must conform to valid values',
    severity: 'critical',
    wcagCriterion: '4.1.2',
    wcagLevel: 'A',
    wcagTitle: 'Name, Role, Value',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/aria-valid-attr-value',
    category: 'ARIA',
    whatItIs:
      'An ARIA attribute (such as aria-expanded, aria-controls, or aria-labelledby) contains an invalid token or references an element ID that does not exist.',
    whyItMatters:
      'Broken ARIA references give assistive technology misleading or missing state information, making expandable menus, dialogs, and tabs unpredictable.',
    whoIsAffected: [
      'Screen reader users interacting with custom widgets and menus',
      'Braille display users relying on accurate role and state output',
    ],
    solutionSummary:
      'Use valid enum values (such as "true" or "false" for aria-expanded) and verify referenced IDs exist in the DOM.',
    recommendedSteps: [
      'Prefer native HTML elements (<button>, <details>, <dialog>) over custom ARIA widgets.',
      'Verify every aria-controls or aria-labelledby ID matches an active element id.',
      'Check boolean ARIA attributes render strictly "true" or "false".',
    ],
    beforeHtml: `<button aria-expanded="open" aria-controls="mobile-nav-missing">
  Menu
</button>`,
    afterHtml: `<button type="button" aria-expanded="false" aria-controls="mobile-nav">
  Menu
</button>
<nav id="mobile-nav" hidden>...</nav>`,
  },
  'heading-order': {
    ruleId: 'heading-order',
    title: 'Heading levels should only increase by one',
    severity: 'moderate',
    wcagCriterion: '1.3.1',
    wcagLevel: 'A',
    wcagTitle: 'Info and Relationships',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/heading-order',
    category: 'Structure',
    whatItIs:
      'The document skips a heading rank (for example jumping directly from <h1> to <h4>) instead of following a sequential outline.',
    whyItMatters:
      'Screen reader users rely on heading hierarchy like a table of contents to skim sections quickly. Skipped ranks suggest missing content or confusing section nesting.',
    whoIsAffected: [
      'Screen reader users navigating by heading shortcuts',
      'People with cognitive disabilities reading structured long-form pages',
    ],
    solutionSummary:
      'Use sequential heading levels (h1 -> h2 -> h3) for document structure and control font size separately using CSS.',
    recommendedSteps: [
      'Reserve one <h1> for the primary page title.',
      'Follow sequentially with <h2> for major sections and <h3> for subsections.',
      'Style visual size with CSS classes rather than choosing headings for appearance.',
    ],
    beforeHtml: `<h1>Service Schedule</h1>
<h4 class="text-lg">Weekend departures</h4>`,
    afterHtml: `<h1>Service Schedule</h1>
<h2 class="text-lg">Weekend departures</h2>`,
  },
  'html-has-lang': {
    ruleId: 'html-has-lang',
    title: '<html> element must have a lang attribute',
    severity: 'serious',
    wcagCriterion: '3.1.1',
    wcagLevel: 'A',
    wcagTitle: 'Language of Page',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/html-has-lang',
    category: 'Structure',
    whatItIs:
      'The root <html> tag does not declare the primary human language of the page.',
    whyItMatters:
      'Without a valid BCP 47 language code, screen readers default to the user system language and may pronounce words incomprehensibly.',
    whoIsAffected: [
      'Screen reader users and Braille translation software users',
      'Visitors relying on browser translation tools',
    ],
    solutionSummary:
      'Add a valid lang attribute to the root <html> element matching the primary language of the page.',
    recommendedSteps: [
      'Add lang="en" (or the matching ISO language tag) on the opening <html> tag.',
      'Mark inline passages in another language with their own lang attribute (e.g., lang="fr").',
    ],
    beforeHtml: `<!doctype html>
<html>
  <head><title>Portal</title></head>`,
    afterHtml: `<!doctype html>
<html lang="en">
  <head><title>Portal</title></head>`,
  },
  'landmark-one-main': {
    ruleId: 'landmark-one-main',
    title: 'Document should have one main landmark',
    severity: 'moderate',
    wcagCriterion: '1.3.1',
    wcagLevel: 'A',
    wcagTitle: 'Info and Relationships',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/landmark-one-main',
    category: 'Structure',
    whatItIs:
      'The page omits a semantic <main> landmark wrapping the primary content area.',
    whyItMatters:
      'Landmarks let assistive technology users jump straight past repeating headers and sidebars to reach the primary content immediately.',
    whoIsAffected: [
      'Screen reader users navigating by page landmarks',
      'Keyboard users pairing landmarks with a skip-to-content link',
    ],
    solutionSummary:
      'Wrap the primary content of each page inside a single <main> element.',
    recommendedSteps: [
      'Place header navigation inside <header> / <nav> and primary content inside <main>.',
      'Pair <main id="main-content"> with a visible-on-focus skip link at the top of <body>.',
    ],
    beforeHtml: `<div class="page-wrapper">
  <div class="content">...</div>
</div>`,
    afterHtml: `<div class="page-wrapper">
  <main id="main-content" class="content">...</main>
</div>`,
  },
  'focus-visible': {
    ruleId: 'focus-visible',
    title: 'Interactive elements must display a visible focus indicator',
    severity: 'serious',
    wcagCriterion: '2.4.7',
    wcagLevel: 'AA',
    wcagTitle: 'Focus Visible',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/focus-order-semantics',
    category: 'Navigation',
    whatItIs:
      'Stylesheet rules remove the browser focus outline without providing an accessible replacement indicator.',
    whyItMatters:
      'Keyboard-only users lose track of which link or button is active when focus indicators are suppressed.',
    whoIsAffected: [
      'Keyboard-only and switch device users',
      'People with motor disabilities navigating without a mouse',
      'Low-vision users tracking the active control',
    ],
    solutionSummary:
      'Keep clear, high-contrast outlines using :focus-visible instead of applying outline: none globally.',
    recommendedSteps: [
      'Remove unguarded outline: none rules from links and buttons.',
      'Style :focus-visible with at least a 2px high-contrast outline and offset.',
    ],
    beforeHtml: `button:focus {
  outline: none;
}`,
    afterHtml: `button:focus-visible {
  outline: 2px solid #1d4ed8;
  outline-offset: 2px;
}`,
  },
  'region': {
    ruleId: 'region',
    title: 'All page content should be contained by landmarks',
    severity: 'minor',
    wcagCriterion: '1.3.1',
    wcagLevel: 'A',
    wcagTitle: 'Info and Relationships',
    wcagUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html',
    axeRuleUrl: 'https://dequeuniversity.com/rules/axe/4.10/region',
    category: 'Structure',
    whatItIs:
      'Some standalone blocks of text or utility banners sit outside semantic landmark elements like <header>, <nav>, <main>, <aside>, or <footer>.',
    whyItMatters:
      'Users navigating solely by landmark regions may miss announcements or notices placed outside landmark boundaries.',
    whoIsAffected: ['Screen reader users jumping between page regions'],
    solutionSummary:
      'Move stray banners or notices inside an appropriate semantic landmark such as <header>, <main>, or <aside aria-label="Announcements">.',
    recommendedSteps: [
      'Group top announcements in <header> or a labeled <aside>.',
      'Ensure footer disclaimers and copyright lines sit inside <footer>.',
    ],
    beforeHtml: `<div class="notice">Scheduled maintenance Sunday at 02:00 UTC.</div>`,
    afterHtml: `<aside aria-label="Service announcement" class="notice">
  Scheduled maintenance Sunday at 02:00 UTC.
</aside>`,
  },
};

export function getRuleById(ruleId: string): RuleDefinition {
  return RULES_LIBRARY[ruleId] ?? RULES_LIBRARY['region'];
}

export const ALL_RULES: RuleDefinition[] = Object.values(RULES_LIBRARY);
