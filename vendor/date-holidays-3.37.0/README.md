# Vendored date-holidays 3.37.0 (official unmodified UMD build)

- Upstream: https://github.com/commenthol/date-holidays/tree/v3.37.0
- Registry metadata: https://registry.npmjs.org/date-holidays/3.37.0
- Exact package archive: https://registry.npmjs.org/date-holidays/-/date-holidays-3.37.0.tgz
- Original CDN distribution: https://cdn.jsdelivr.net/npm/date-holidays@3.37.0/dist/umd.min.js
- Verified package SHA-1: `1eda1feb6ba499eb641604635db9908eefd57eee`
- Verified package SHA-512 integrity: `sha512-Fm9Qse02AirV2eKJJPvmDOcJmGfdecAqDNDjEc1MgMiNzZ9+dlpzNeGJpFkvajDQ5nuSBACCBXPv4COfsLEo0w==`
- `umd.min.js` (1,497,715 bytes) SHA-256: `39cb077321830d8417fd2a573bcf652c3d76b9ad6c1d877974a835ebb94d59b8` — byte-for-byte equal to the existing CDN URL when verified.
- Original [LICENSE](LICENSE) spells out ISC software and CC BY-SA 3.0 calendar data with its full attribution list. [Bundled notices](umd.min.js.LICENSE.txt) accompany the exact UMD; [DEPENDENCIES-LICENSES.txt](DEPENDENCIES-LICENSES.txt) contains full original license texts and release integrity for the ten exact dependencies identified from the upstream UMD source map. Obtain that original source map and source distribution from the registry archive; no modified package is published.

The application worker supports the pinned UMD’s namespace default export and imports this same-origin artifact rather than needing the external CDN. Saved local reference dates remain available if worker loading fails. Calendar dates are reference data, not legal advice; check official calendars for statutory holidays.

Re-run offline tests from the repository root: `node tools/test-date-holidays-worker.mjs`.
