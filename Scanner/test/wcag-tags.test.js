import test from 'node:test';
import assert from 'node:assert/strict';
import axe from 'axe-core';
import { WCAG_TAGS } from '../src/wcag-tags.js';

test('scanner only requests WCAG tags supported by its axe-core version', () => {
  const supportedTags = new Set(axe.getRules().flatMap((rule) => rule.tags));

  for (const tags of Object.values(WCAG_TAGS)) {
    for (const tag of tags) {
      assert.ok(supportedTags.has(tag), `axe-core does not support the ${tag} tag`);
    }
  }
});
