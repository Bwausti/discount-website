# D2C Mattress Price Audit — August 12, 2026

## Scope and policy

- Live catalog snapshot: Discount Mattress public Shopify catalog on August 12, 2026.
- Scope: every product whose Shopify product type is `Mattress`.
- Reference price: the public price a consumer could pay on the brand's official D2C site on the verification date. When a promotion was active, the current promotional selling price was used.
- Verification standard: a variant was marked verified only when the local product and size had a defensible one-to-one official match.
- No theme price text was changed. The theme correctly reads prices from Shopify product variants.

## Deliverables

- `data/d2c-price-updates-2026-08-12.csv` — update manifest with Shopify variant IDs, live prices, verified D2C prices, deltas, dates, and sources.
- `data/d2c-price-review-2026-08-12.csv` — variants that require a catalog decision rather than a guessed price.
- `data/d2c-price-audit-2026-08-12.json` — machine-readable audit summary and per-product coverage.
- `data/live-products-snapshot.json` — the live public catalog used for comparison.
- `scripts/build-d2c-price-audit.mjs` — reproducible generator and consistency check.

## Important catalog decisions

- **Puffy Lux Hybrid is a duplicate local product.** Puffy now sells a single Puffy Lux hybrid mattress. Keep `Puffy Lux` and merge/archive the duplicate `Puffy Lux Hybrid` product rather than maintaining two price grids.
- **Duplicate `CA King` variants exist on several Puffy products.** Puffy's current public size is `Cal King`; the duplicate `CA King` spelling was mapped to the same price in the update manifest, but the duplicate variants should be removed during catalog cleanup.
- **Puffy Monarch Twin and Full are no longer current D2C sizes.** They remain in the review file.
- **BEDGEAR M3/M5 no longer have Twin/Twin XL/Full D2C configurations.** Only current Queen, King, and California King matches were priced.
- **Jamison publishes collection-level starting prices only.** Only the actual starting variant can be verified publicly; the other sizes need a dealer price sheet or store confirmation.
- **Serta iComfort and iComfortPro local products collapse several configurations into one variant per size.** Because official prices differ by feel and height, those products must be split into configuration-specific products or tied to a specific model before exact pricing can be assigned.
- **Posh + Lavish Providence 3-inch Pillow Top has no current Twin size on the D2C page.** That orphaned local size remains in review.

## Official sources

- [Helix](https://helixsleep.com/products/midnight)
- [Puffy](https://puffy.com/)
- [Nectar](https://www.nectarsleep.com/mattresses)
- [DreamCloud](https://www.dreamcloudsleep.com/mattresses)
- [BEDGEAR](https://bedgear.com/collections/mattresses)
- [Naturepedic](https://www.naturepedic.com/adult/mattresses/compare)
- [PranaSleep](https://pranasleep.com/products/karma-elite-2)
- [Posh + Lavish](https://www.poshandlavish.com/products)
- [Jamison](https://www.jamisonbedding.com/)
- [Serta](https://www.serta.com/collections/mattresses)

## Applied and verified

- The verified manifest was applied to the live `discount-mattress-4` Shopify store using the authorized `sleepsellers@gmail.com` account.
- All 338 directly verifiable mattress variants now match the audited D2C prices.
- A fresh public storefront read checked every Shopify variant ID in the update manifest: **338 matched, 0 mismatches**.
- The 41 variants in `data/d2c-price-review-2026-08-12.csv` were intentionally left unchanged because the current brand sites do not provide a defensible one-to-one product/size match. Do not price those rows until the catalog decisions above are resolved.
