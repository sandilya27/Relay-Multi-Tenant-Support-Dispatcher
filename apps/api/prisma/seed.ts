import { PrismaClient, Role, Tier } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Superadmin
  const superadmin = await prisma.user.upsert({
    where: { email: 'admin@relay.dev' },
    update: {},
    create: {
      email: 'admin@relay.dev',
      passwordHash: await bcrypt.hash('superadmin123', 10),
      role: Role.SUPERADMIN,
      tenantId: null,
    },
  });
  console.log(`Superadmin created: ${superadmin.email}`);

  // Acme Corp
  const acme = await prisma.tenant.upsert({
    where: { slug: 'acme-corp' },
    update: {},
    create: {
      name: 'Acme Corp',
      slug: 'acme-corp',
      description: 'A leading provider of enterprise software solutions.',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@acme.com' },
    update: {},
    create: {
      email: 'admin@acme.com',
      passwordHash: await bcrypt.hash('acme123', 10),
      role: Role.TENANT_ADMIN,
      tenantId: acme.id,
    },
  });
  console.log(`Tenant created: ${acme.name}`);

  // Acme customers
  const acmeCustomers = [
    { email: 'alice@acme-client.com', name: 'Alice Johnson', tier: Tier.GOLD },
    { email: 'bob@acme-client.com', name: 'Bob Smith', tier: Tier.GOLD },
    { email: 'carol@acme-client.com', name: 'Carol Williams', tier: Tier.SILVER },
    { email: 'david@acme-client.com', name: 'David Brown', tier: Tier.SILVER },
    { email: 'eve@acme-client.com', name: 'Eve Davis', tier: Tier.BRONZE },
  ];

  for (const customer of acmeCustomers) {
    await prisma.customer.upsert({
      where: { tenantId_email: { tenantId: acme.id, email: customer.email } },
      update: {},
      create: { ...customer, tenantId: acme.id },
    });
  }
  console.log(`Acme customers seeded (${acmeCustomers.length})`);

  // Acme KB articles
  const acmeKb = [
    {
      title: 'How to reset your password',
      content:
        'To reset your password, click "Forgot Password" on the login page. You will receive an email with a reset link valid for 24 hours. If you do not receive it, check your spam folder.',
      tags: ['password', 'account', 'login'],
    },
    {
      title: 'Refund Policy',
      content:
        'Acme Corp offers a 30-day money-back guarantee on all plans. To request a refund, contact support with your order number. Refunds are processed within 5–7 business days.',
      tags: ['billing', 'refund', 'payment'],
    },
    {
      title: 'Shipping Delays',
      content:
        'Current shipping estimates are 3–5 business days for standard and 1–2 for express. During peak periods, delays of 1–2 extra days may occur. Track your order via the Orders dashboard.',
      tags: ['shipping', 'delivery', 'order'],
    },
    {
      title: 'Upgrading to Gold Tier',
      content:
        'Gold tier customers receive priority support (4-hour SLA), a dedicated account manager, and access to beta features. Upgrade from the Billing section of your dashboard or contact your account manager.',
      tags: ['tier', 'gold', 'upgrade', 'billing'],
    },
  ];

  for (const article of acmeKb) {
    await prisma.kbArticle.upsert({
      where: {
        // Upsert by title + tenantId combo
        // Prisma requires a unique field — using a findFirst + create pattern instead
        id: (
          await prisma.kbArticle.findFirst({
            where: { tenantId: acme.id, title: article.title },
          })
        )?.id ?? 'non-existent-id',
      },
      update: {},
      create: { ...article, tenantId: acme.id },
    });
  }
  console.log(`Acme KB articles seeded (${acmeKb.length})`);

  // Globex Inc
  const globex = await prisma.tenant.upsert({
    where: { slug: 'globex-inc' },
    update: {},
    create: {
      name: 'Globex Inc',
      slug: 'globex-inc',
      description: 'Industrial automation and robotics solutions.',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@globex.com' },
    update: {},
    create: {
      email: 'admin@globex.com',
      passwordHash: await bcrypt.hash('globex123', 10),
      role: Role.TENANT_ADMIN,
      tenantId: globex.id,
    },
  });
  console.log(`Tenant created: ${globex.name}`);

  // Globex customers
  const globexCustomers = [
    { email: 'frank@globex-client.com', name: 'Frank Miller', tier: Tier.GOLD },
    { email: 'grace@globex-client.com', name: 'Grace Lee', tier: Tier.SILVER },
    { email: 'henry@globex-client.com', name: 'Henry Wilson', tier: Tier.SILVER },
    { email: 'iris@globex-client.com', name: 'Iris Chen', tier: Tier.BRONZE },
  ];

  for (const customer of globexCustomers) {
    await prisma.customer.upsert({
      where: { tenantId_email: { tenantId: globex.id, email: customer.email } },
      update: {},
      create: { ...customer, tenantId: globex.id },
    });
  }
  console.log(`Globex customers seeded (${globexCustomers.length})`);

  // Globex KB articles
  const globexKb = [
    {
      title: 'API Rate Limits',
      content:
        'The Globex API enforces rate limits of 1000 requests/minute for Gold tier and 200 requests/minute for Silver/Bronze. Exceeding limits returns a 429 status. Use exponential backoff for retries.',
      tags: ['api', 'rate-limit', 'developer'],
    },
    {
      title: 'Exporting Your Data',
      content:
        'You can export all your data from Settings → Data Management → Export. Exports are available in CSV and JSON formats. Large exports are processed asynchronously and emailed when ready.',
      tags: ['data', 'export', 'settings'],
    },
    {
      title: 'Dashboard Troubleshooting',
      content:
        'If your dashboard shows stale data, try a hard refresh (Ctrl+Shift+R). If metrics are missing, check that your API integration is sending events correctly. Contact support with your workspace ID for deeper investigation.',
      tags: ['dashboard', 'troubleshooting', 'metrics'],
    },
  ];

  for (const article of globexKb) {
    await prisma.kbArticle.upsert({
      where: {
        id:
          (
            await prisma.kbArticle.findFirst({
              where: { tenantId: globex.id, title: article.title },
            })
          )?.id ?? 'non-existent-id',
      },
      update: {},
      create: { ...article, tenantId: globex.id },
    });
  }
  console.log(`Globex KB articles seeded (${globexKb.length})`);

  console.log('\nSeed complete!');
  console.log('\nDemo credentials:');
  console.log('  Superadmin  → admin@relay.dev     / superadmin123');
  console.log('  Acme Admin  → admin@acme.com       / acme123');
  console.log('  Globex Admin→ admin@globex.com     / globex123');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
