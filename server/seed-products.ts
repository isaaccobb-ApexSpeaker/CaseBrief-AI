import { getUncachableStripeClient } from './stripeClient';

async function seedProducts() {
  const stripe = await getUncachableStripeClient();

  console.log('Creating CaseBrief AI subscription products...');

  const existingProducts = await stripe.products.search({ query: "name:'CaseBrief'" });
  if (existingProducts.data.length > 0) {
    console.log('Products already exist. Skipping seed.');
    console.log('Existing products:', existingProducts.data.map(p => p.name).join(', '));
    return;
  }

  const soloProduct = await stripe.products.create({
    name: 'CaseBrief AI Solo',
    description: 'For solo practitioners - 10 active matters, all core features',
    metadata: {
      planType: 'solo',
      activeMatterLimit: '10',
    },
  });

  const soloMonthlyPrice = await stripe.prices.create({
    product: soloProduct.id,
    unit_amount: 19900,
    currency: 'usd',
    recurring: { interval: 'month' },
    metadata: { billingInterval: 'monthly' },
  });

  const soloAnnualPrice = await stripe.prices.create({
    product: soloProduct.id,
    unit_amount: 190800,
    currency: 'usd',
    recurring: { interval: 'year' },
    metadata: { billingInterval: 'annual' },
  });

  console.log('Solo Plan created:');
  console.log(`  Product ID: ${soloProduct.id}`);
  console.log(`  Monthly Price ID: ${soloMonthlyPrice.id}`);
  console.log(`  Annual Price ID: ${soloAnnualPrice.id}`);

  const firmProduct = await stripe.products.create({
    name: 'CaseBrief AI Firm',
    description: 'For small firms - 50 active matters, team features, priority support',
    metadata: {
      planType: 'firm',
      activeMatterLimit: '50',
    },
  });

  const firmMonthlyPrice = await stripe.prices.create({
    product: firmProduct.id,
    unit_amount: 49900,
    currency: 'usd',
    recurring: { interval: 'month' },
    metadata: { billingInterval: 'monthly' },
  });

  const firmAnnualPrice = await stripe.prices.create({
    product: firmProduct.id,
    unit_amount: 478800,
    currency: 'usd',
    recurring: { interval: 'year' },
    metadata: { billingInterval: 'annual' },
  });

  console.log('Firm Plan created:');
  console.log(`  Product ID: ${firmProduct.id}`);
  console.log(`  Monthly Price ID: ${firmMonthlyPrice.id}`);
  console.log(`  Annual Price ID: ${firmAnnualPrice.id}`);

  const firmPlusProduct = await stripe.products.create({
    name: 'CaseBrief AI Firm Plus',
    description: 'For large firms - Unlimited matters, all features, white-glove support',
    metadata: {
      planType: 'firmplus',
      activeMatterLimit: 'unlimited',
    },
  });

  const firmPlusAnnualPrice = await stripe.prices.create({
    product: firmPlusProduct.id,
    unit_amount: 1500000,
    currency: 'usd',
    recurring: { interval: 'year' },
    metadata: { billingInterval: 'annual' },
  });

  console.log('Firm Plus Plan created:');
  console.log(`  Product ID: ${firmPlusProduct.id}`);
  console.log(`  Annual Price ID: ${firmPlusAnnualPrice.id}`);

  console.log('\n--- IMPORTANT ---');
  console.log('Update shared/plans.ts with these price IDs:');
  console.log(`solo.stripePriceIds.monthly = "${soloMonthlyPrice.id}"`);
  console.log(`solo.stripePriceIds.annual = "${soloAnnualPrice.id}"`);
  console.log(`firm.stripePriceIds.monthly = "${firmMonthlyPrice.id}"`);
  console.log(`firm.stripePriceIds.annual = "${firmAnnualPrice.id}"`);
  console.log(`firmplus.stripePriceIds.annual = "${firmPlusAnnualPrice.id}"`);
}

seedProducts().catch(console.error);
