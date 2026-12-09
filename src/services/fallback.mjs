import { readFileSync } from 'node:fs';

const files = {
  scene: 'forest_of_hesitation.scene.json',
  quest: 'door_that_remembers.quest.json',
  persona: 'archivist_anon.persona.json',
};

const examples = new Map(Object.entries(files).map(([kind, filename]) => {
  const url = new URL(`../../fixtures/${filename}`, import.meta.url);
  return [kind, JSON.parse(readFileSync(url, 'utf8'))];
}));

export function rewriteTheDream(kind) {
  return structuredClone(examples.get(kind));
}
