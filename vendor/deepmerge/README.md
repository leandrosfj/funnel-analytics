# Temporary patched deepmerge

Based on the published MIT-licensed deepmerge 4.3.1 `dist/cjs.js` (SHA-256 `2e5160f84a1141bd927264afe4d15766f1e6cf07daef182b37ff53fea121de7d`), including its bundled is-mergeable-object helper. Original license is retained. Source: https://github.com/TehShrike/deepmerge/tree/v4.3.1.

This is a local, explicitly maintained security fork, not an upstream patched release. It replaces all three destination property assignments with `Object.defineProperty` data-property creation. This prevents inherited `__proto__` setters from changing the result prototype when copying either a hostile target or a null-prototype source/target pair. Other merge semantics remain unchanged. The regression is exercised through the actual Rollup caller's resolved package in tests/unit/build-dependencies.test.ts.

The local package has a distinct name to distinguish patched code from the vulnerable registry release. npm audit does not audit this unpublished package; the independent regression tests and source review are required evidence. The advisory has not been suppressed or allowed-listed. Remove this fork once a compatible upstream replacement or official fix is available and validated.
