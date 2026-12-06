#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises';

const ROOT = new URL('../', import.meta.url);
const LIVE_CATALOG_PATH = new URL('data/live-products-snapshot.json', ROOT);
const AUDIT_JSON_PATH = new URL('data/d2c-price-audit-2026-08-12.json', ROOT);
const UPDATE_CSV_PATH = new URL('data/d2c-price-updates-2026-08-12.csv', ROOT);
const REVIEW_CSV_PATH = new URL('data/d2c-price-review-2026-08-12.csv', ROOT);

const VERIFIED_AT = '2026-08-12';

const SOURCE_URLS = {
  Helix: 'https://helixsleep.com/products/midnight',
  Puffy: 'https://puffy.com/',
  Nectar: 'https://www.nectarsleep.com/mattresses',
  DreamCloud: 'https://www.dreamcloudsleep.com/mattresses',
  Bedgear: 'https://bedgear.com/collections/mattresses',
  Naturepedic: 'https://www.naturepedic.com/adult/mattresses/compare',
  PranaSleep: 'https://pranasleep.com/products/karma-elite-2',
  'Posh and Lavish': 'https://www.poshandlavish.com/products',
  Jamison: 'https://www.jamisonbedding.com/',
  Serta: 'https://www.serta.com/collections/mattresses',
};

const sizeMap = (values) => Object.fromEntries(values.map(([size, price]) => [size, price]));

const HELIX_CORE = sizeMap([
  ['Twin', 799], ['Twin XL', 895], ['Full', 999], ['Queen', 1183], ['King', 1489], ['CA King', 1489],
]);
const HELIX_LUXE = sizeMap([
  ['Twin', 1194], ['Twin XL', 1386], ['Full', 1695], ['Queen', 1999], ['King', 2399], ['CA King', 2399],
]);
const HELIX_ELITE = sizeMap([
  ['Twin', 2099], ['Twin XL', 2299], ['Full', 2749], ['Queen', 3198], ['King', 3799], ['CA King', 3799],
]);
const HELIX_PLUS = sizeMap([
  ['Twin', 906], ['Twin XL', 999], ['Full', 1106], ['Queen', 1279], ['King', 1599], ['CA King', 1599],
]);
const HELIX_PLUS_LUXE = sizeMap([
  ['Twin', 1299], ['Twin XL', 1493], ['Full', 1799], ['Queen', 2099], ['King', 2495], ['CA King', 2495],
]);

const REFERENCE_PRICES = {
  'helix-sunset': HELIX_CORE,
  'helix-moonlight': HELIX_CORE,
  'helix-midnight': HELIX_CORE,
  'helix-dusk': HELIX_CORE,
  'helix-dawn': HELIX_CORE,
  'helix-twilight': HELIX_CORE,
  'helix-plus': HELIX_PLUS,
  'helix-sunset-luxe': HELIX_LUXE,
  'helix-moonlight-luxe': HELIX_LUXE,
  'helix-midnight-luxe': HELIX_LUXE,
  'helix-dusk-luxe': HELIX_LUXE,
  'helix-dawn-luxe': HELIX_LUXE,
  'helix-twilight-luxe': HELIX_LUXE,
  'helix-plus-luxe': HELIX_PLUS_LUXE,
  'helix-sunset-elite': HELIX_ELITE,
  'helix-moonlight-elite': HELIX_ELITE,
  'helix-midnight-elite': HELIX_ELITE,
  'helix-dusk-elite': HELIX_ELITE,
  'helix-dawn-elite': HELIX_ELITE,
  'helix-twilight-elite': HELIX_ELITE,
  'helix-plus-elite': HELIX_ELITE,

  'puffy-cloud': sizeMap([
    ['Twin', 449], ['Twin XL', 749], ['Full', 899], ['Queen', 1049], ['King', 1249], ['Cal King', 1249], ['Split King', 1498],
  ]),
  'puffy-lux': sizeMap([
    ['Twin', 749], ['Twin XL', 1099], ['Full', 1349], ['Queen', 1549], ['King', 1749], ['Cal King', 1749], ['Split King', 2198],
  ]),
  'puffy-lux-hybrid': sizeMap([
    ['Twin', 749], ['Twin XL', 1099], ['Full', 1349], ['Queen', 1549], ['King', 1749], ['Cal King', 1749], ['Split King', 2198],
  ]),
  'puffy-royal-hybrid': sizeMap([
    ['Twin', 1089], ['Twin XL', 1499], ['Full', 2199], ['Queen', 2449], ['King', 2749], ['Cal King', 2749], ['Split King', 2998],
  ]),
  'puffy-monarch': sizeMap([
    ['Twin XL', 1949], ['Queen', 3349], ['King', 3849], ['Cal King', 3849], ['Split King', 3898],
  ]),

  'nectar-classic-memory-foam': sizeMap([
    ['Twin', 349], ['Twin XL', 549], ['Full', 599], ['Queen', 699], ['King', 899], ['CA King', 899],
  ]),
  'nectar-classic-hybrid': sizeMap([
    ['Twin', 499], ['Twin XL', 749], ['Full', 749], ['Queen', 849], ['King', 1049], ['CA King', 1049],
  ]),
  'nectar-premier-memory-foam': sizeMap([
    ['Twin', 549], ['Twin XL', 749], ['Full', 899], ['Queen', 999], ['King', 1099], ['CA King', 1099],
  ]),
  'nectar-premier-hybrid': sizeMap([
    ['Twin', 799], ['Twin XL', 999], ['Full', 1149], ['Queen', 1199], ['King', 1399], ['CA King', 1399],
  ]),
  'nectar-luxe-memory-foam': sizeMap([
    ['Twin', 1149], ['Twin XL', 1249], ['Full', 1349], ['Queen', 1399], ['King', 1649], ['CA King', 1649],
  ]),
  'nectar-luxe-hybrid': sizeMap([
    ['Twin', 1199], ['Twin XL', 1399], ['Full', 1499], ['Queen', 1649], ['King', 1899], ['CA King', 1899],
  ]),
  'nectar-ultra-memory-foam': sizeMap([
    ['Twin', 1499], ['Twin XL', 1799], ['Full', 1899], ['Queen', 1999], ['King', 2299], ['CA King', 2299],
  ]),
  'nectar-ultra-hybrid': sizeMap([
    ['Twin', 1749], ['Twin XL', 2049], ['Full', 2149], ['Queen', 2249], ['King', 2549], ['CA King', 2549],
  ]),
  'nectar-kids-mattress': sizeMap([['Twin', 299], ['Full', 399]]),

  'dreamcloud-classic-hybrid': sizeMap([
    ['Twin', 399], ['Twin XL', 599], ['Full', 649], ['Queen', 699], ['King', 899], ['CA King', 899],
  ]),
  'dreamcloud-classic-memory-foam': sizeMap([
    ['Twin', 299], ['Twin XL', 699], ['Full', 749], ['Queen', 799], ['King', 999], ['CA King', 999],
  ]),
  'dreamcloud-premier-hybrid': sizeMap([
    ['Twin', 799], ['Twin XL', 899], ['Full', 999], ['Queen', 1099], ['King', 1299], ['CA King', 1299],
  ]),
  'dreamcloud-premier-memory-foam': sizeMap([
    ['Twin', 899], ['Twin XL', 999], ['Full', 1099], ['Queen', 1199], ['King', 1399], ['CA King', 1399],
  ]),
  'dreamcloud-luxe-hybrid': sizeMap([
    ['Twin', 1199], ['Twin XL', 1399], ['Full', 1499], ['Queen', 1599], ['King', 1799], ['CA King', 1799],
  ]),
  'dreamcloud-luxe-memory-foam': sizeMap([
    ['Twin', 1299], ['Twin XL', 1399], ['Full', 1599], ['Queen', 1699], ['King', 1899], ['CA King', 1899],
  ]),
  'dreamcloud-ultra-hybrid': sizeMap([
    ['Twin', 1499], ['Twin XL', 1699], ['Full', 1699], ['Queen', 2099], ['King', 2299], ['CA King', 2299],
  ]),
  'dreamcloud-ultra-memory-foam': sizeMap([
    ['Twin', 1599], ['Twin XL', 1899], ['Full', 1899], ['Queen', 2299], ['King', 2499], ['CA King', 2499],
  ]),

  'naturepedic-eos-classic': sizeMap([
    ['Twin', 2399], ['Twin XL', 2699], ['Full', 3399], ['Queen', 3799], ['King', 4699], ['Cal King', 4699],
  ]),
  'naturepedic-eos-pillow-top': sizeMap([
    ['Twin', 3299], ['Twin XL', 3599], ['Full', 4599], ['Queen', 4999], ['King', 5999], ['Cal King', 5999],
  ]),
  'naturepedic-concerto-pillow-top': sizeMap([
    ['Twin', 1799], ['Twin XL', 2099], ['Full', 2799], ['Queen', 2999], ['King', 3799], ['Cal King', 3799],
  ]),
  'naturepedic-serenade': sizeMap([
    ['Twin', 1399], ['Twin XL', 1599], ['Full', 1799], ['Queen', 1999], ['King', 2799], ['Cal King', 2799],
  ]),

  'providence': sizeMap([
    ['Twin', 2499], ['Twin XL', 2599], ['Full', 2699], ['Queen', 2799], ['King', 3899],
  ]),
  'providence-3-true-pillow-top': sizeMap([
    ['Twin XL', 3739], ['Full', 3939], ['Queen', 4099], ['King', 5419], ['CA King', 5419],
  ]),

  'karma-elite-2-hybrid-firm': sizeMap([
    ['Twin', 2999.95], ['Twin XL', 3299.95], ['Full', 3299.95], ['Queen', 3849.95], ['King', 5049.95], ['CA King', 5049.95],
  ]),
  'karma-elite-2-hybrid-plush': sizeMap([
    ['Twin', 2999.95], ['Twin XL', 3299.95], ['Full', 3299.95], ['Queen', 3849.95], ['King', 5049.95], ['CA King', 5049.95],
  ]),
  'karma-elite-2-hybrid-super-cush': sizeMap([
    ['Twin', 3949.95], ['Twin XL', 4199.95], ['Full', 4199.95], ['Queen', 4599.95], ['King', 5949.95], ['CA King', 5949.95],
  ]),

  'jamison-autograph-collection': { Twin: 599.99 },
  'jamison-resort-foam-collection': { Twin: 899.99 },

  'serta-cascade-canyon-firm': sizeMap([
    ['Twin', 799], ['Twin XL', 829], ['Full', 879], ['Queen', 899], ['King', 1199], ['CA King', 1199],
  ]),
  'serta-cascade-canyon-medium': sizeMap([
    ['Twin', 799], ['Twin XL', 829], ['Full', 879], ['Queen', 899], ['King', 1199], ['CA King', 1199],
  ]),
  'serta-cascade-range-plush-pillow-top': sizeMap([
    ['Twin', 1199], ['Twin XL', 1229], ['Full', 1279], ['Queen', 1299], ['King', 1599], ['CA King', 1599],
  ]),
};

const NORMALIZED_HANDLES = {
  // No active D2C product exists under "Cascade Ridge". The official match is
  // Serta's currently published entry-level plush hybrid, Cascade Bluff.
  'serta-cascade-ridge-plush': 'serta-cascade-bluff-plush',
};

const NORMALIZED_VARIANT_TITLES = {
  // Historical imports created a second California King spelling. Both point
  // to the same D2C size, so they intentionally share the same reference price.
  'CA King': 'Cal King',
};

REFERENCE_PRICES['serta-cascade-bluff-plush'] = sizeMap([
  ['Twin', 1299], ['Twin XL', 1329], ['Full', 1379], ['Queen', 1399], ['King', 1699], ['CA King', 1699],
]);

const REVIEW_REASONS = {
  'bedgear-m3': 'Official M3 is now sold only in Queen, King, California King, split, and split-head sizes; live Twin/Twin XL/Full variants have no D2C match.',
  'bedgear-m5': 'Official M5 is now sold only in Queen, King, California King, split, and split-head sizes; live Twin/Twin XL/Full variants have no D2C match.',
  'jamison-autograph-collection': 'Jamison publishes only a collection-level starting price; non-starting sizes cannot be verified from the public D2C site.',
  'jamison-resort-foam-collection': 'Jamison publishes only a collection-level starting price; non-starting sizes cannot be verified from the public D2C site.',
  'puffy-lux-hybrid': 'Puffy now sells a single Puffy Lux Hybrid line. This duplicate local product should be merged with Puffy Lux rather than maintained separately.',
  'serta-icomfort-mattress': 'The local product combines several Serta iComfort feels/heights into one variant per size; current D2C prices differ by configuration, so a one-to-one price is not defensible.',
  'serta-icomfortpro-mattress': 'The local product combines multiple iComfortPro configurations into one variant per size; current D2C prices differ by configuration, so a one-to-one price is not defensible.',
};

const SPECIAL_PRICE_MAP = {
  'bedgear-m3': sizeMap([['Queen', 2499.99], ['King', 3199.99], ['CA King', 3199.99]]),
  'bedgear-m5': sizeMap([['Queen', 3499.99], ['King', 4299.99], ['CA King', 4299.99]]),
};

const csvEscape = (value) => {
  const stringValue = value == null ? '' : String(value);
  return /[",\n]/.test(stringValue) ? `"${stringValue.replaceAll('"', '""')}"` : stringValue;
};

const toCsv = (rows, columns) => [
  columns.join(','),
  ...rows.map((row) => columns.map((column) => csvEscape(row[column])).join(',')),
].join('\n') + '\n';

const money = (value) => Number(value).toFixed(2);

const raw = JSON.parse(await readFile(LIVE_CATALOG_PATH, 'utf8'));
const products = raw.products ?? raw;
const updates = [];
const reviews = [];
const productSummaries = [];

for (const product of products) {
  if (product.product_type !== 'Mattress') continue;

  const lookupHandle = NORMALIZED_HANDLES[product.handle] ?? product.handle;
  const prices = SPECIAL_PRICE_MAP[product.handle] ?? REFERENCE_PRICES[lookupHandle];
  const sourceUrl = SOURCE_URLS[product.vendor];
  let matched = 0;
  let changed = 0;
  let review = 0;

  for (const variant of product.variants) {
    const normalizedVariantTitle = NORMALIZED_VARIANT_TITLES[variant.title] ?? variant.title;
    const target = prices?.[variant.title] ?? prices?.[normalizedVariantTitle];
    if (target != null && !(product.handle === 'puffy-lux-hybrid')) {
      const current = Number(variant.price);
      updates.push({
        Handle: product.handle,
        Title: product.title,
        Vendor: product.vendor,
        'Variant ID': variant.id,
        'Variant Title': variant.title,
        'Current Price': money(current),
        'D2C Price': money(target),
        'Price Change': money(target - current),
        'Source URL': sourceUrl,
        'Verified At': VERIFIED_AT,
        Notes: NORMALIZED_HANDLES[product.handle]
          ? `Matched to current official model: ${lookupHandle}`
          : '',
      });
      matched += 1;
      if (current !== target) changed += 1;
      continue;
    }

    const reason = REVIEW_REASONS[product.handle]
      ?? (!prices
        ? 'No exact current D2C product/price source was found for this local product.'
        : `The official D2C site does not offer or publicly price the ${variant.title} variant.`);

    reviews.push({
      Handle: product.handle,
      Title: product.title,
      Vendor: product.vendor,
      'Variant ID': variant.id,
      'Variant Title': variant.title,
      'Current Price': money(variant.price),
      Reason: reason,
      'Source URL': sourceUrl,
      'Verified At': VERIFIED_AT,
    });
    review += 1;
  }

  productSummaries.push({
    handle: product.handle,
    title: product.title,
    vendor: product.vendor,
    totalVariants: product.variants.length,
    matchedVariants: matched,
    changedVariants: changed,
    reviewVariants: review,
    sourceUrl,
  });
}

const audit = {
  generatedAt: `${VERIFIED_AT}T00:00:00-05:00`,
  policy: 'Public selling prices on each brand D2C product page as observed on the verification date. Promotional selling prices are used when they are the price a consumer can pay directly.',
  summary: {
    mattressProducts: productSummaries.length,
    mattressVariants: productSummaries.reduce((sum, product) => sum + product.totalVariants, 0),
    directlyVerifiedVariants: updates.length,
    variantsNeedingReview: reviews.length,
    directlyVerifiedProducts: productSummaries.filter((product) => product.matchedVariants > 0).length,
    productsNeedingReview: productSummaries.filter((product) => product.reviewVariants > 0).length,
    changedVerifiedVariants: updates.filter((row) => row['Current Price'] !== row['D2C Price']).length,
    alreadyAccurateVerifiedVariants: updates.filter((row) => row['Current Price'] === row['D2C Price']).length,
  },
  sources: SOURCE_URLS,
  products: productSummaries,
};

await writeFile(AUDIT_JSON_PATH, JSON.stringify(audit, null, 2) + '\n');
await writeFile(UPDATE_CSV_PATH, toCsv(updates, [
  'Handle', 'Title', 'Vendor', 'Variant ID', 'Variant Title', 'Current Price',
  'D2C Price', 'Price Change', 'Source URL', 'Verified At', 'Notes',
]));
await writeFile(REVIEW_CSV_PATH, toCsv(reviews, [
  'Handle', 'Title', 'Vendor', 'Variant ID', 'Variant Title', 'Current Price',
  'Reason', 'Source URL', 'Verified At',
]));

console.log(JSON.stringify(audit.summary, null, 2));
