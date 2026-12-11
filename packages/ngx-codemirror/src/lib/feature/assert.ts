import { CODEMIRROR_FEATURE, CORE_KIND, type CodeMirrorFeature } from "./factory";

/** Dev-mode check: each feature kind once per level; `core` is reserved. */
export function assertUniqueKinds(features: readonly CodeMirrorFeature[]): void {
  const seen = new Set<string>([CORE_KIND]);
  for (const feature of features) {
    const kind = feature[CODEMIRROR_FEATURE];
    if (seen.has(kind)) {
      throw new Error(`provideCodeMirrorConfig: "${kind}" feature passed more than once, or reserved.`);
    }
    seen.add(kind);
  }
}
