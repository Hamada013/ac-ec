# Battery item sources

The approved item lists for the 8 subtests (approved 2026-12-21), copied from the review previews.

- `NN-name/items.js`: the items. This is the source of truth for the app data.
- `NN-name/mkdoc.cjs`: writes `docs/subtests/NN-name.md` from the items.
- `NN-name/build.cjs`: builds the preview pictures from the كلمة / جملة libraries and the picture bank.
- `NN-name/index.html`: the review preview (open it after running build.cjs).
- `lib.tsv`, `adv-ok.tsv`: the picture-name index of the كلمة / جملة libraries, used to find pictures.

Narrative pictures come from `~/General/picture bank/app bank/sequencing/11` (Story A: 1, 8, 4, 5, 9, 10) and `/12` (Story C: 3, 4, 5, 8, 7, 9).
