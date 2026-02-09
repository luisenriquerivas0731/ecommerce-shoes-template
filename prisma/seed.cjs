const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

// Prisma 7: requiere adapter (direct DB connection)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

function mxn(price) {
  // price in MXN pesos -> cents
  return Math.round(price * 100);
}

async function main() {
  // Clean (for template dev only)
  // Nota: este orden asume que existen estas tablas y FKs.
  // Si te falla por FK, cambia el orden o usa deleteMany en el orden inverso a dependencias.
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.image.deleteMany();
  await prisma.variant.deleteMany();
  await prisma.product.deleteMany();

  const products = [
    {
      slug: 'tenis-urbano-negro',
      name: 'Tenis Urbano Negro',
      description: 'Tenis casual para uso diario, cómodo y resistente.',
      brand: 'Tabula Shoes',
      category: 'Tenis',
      priceCents: mxn(899),
      variants: [
        { sku: 'TS-URB-NG-26', size: 26, color: 'Negro', stock: 12 },
        { sku: 'TS-URB-NG-27', size: 27, color: 'Negro', stock: 10 },
        { sku: 'TS-URB-NG-28', size: 28, color: 'Negro', stock: 8 },
      ],
    },
    {
      slug: 'bota-piel-cafe',
      name: 'Bota de Piel Café',
      description: 'Bota formal-casual de piel. Ideal para outfit de oficina.',
      brand: 'Tabula Shoes',
      category: 'Botas',
      priceCents: mxn(1599),
      variants: [
        { sku: 'TS-BOT-CAF-26', size: 26, color: 'Café', stock: 5 },
        { sku: 'TS-BOT-CAF-27', size: 27, color: 'Café', stock: 6 },
        { sku: 'TS-BOT-CAF-28', size: 28, color: 'Café', stock: 4 },
      ],
    },
    {
      slug: 'sandalia-verano-blanca',
      name: 'Sandalia Verano Blanca',
      description: 'Sandalia ligera con suela antideslizante.',
      brand: 'Tabula Shoes',
      category: 'Sandalias',
      priceCents: mxn(499),
      variants: [
        { sku: 'TS-SAN-BLA-25', size: 25, color: 'Blanco', stock: 14 },
        { sku: 'TS-SAN-BLA-26', size: 26, color: 'Blanco', stock: 12 },
        { sku: 'TS-SAN-BLA-27', size: 27, color: 'Blanco', stock: 10 },
      ],
    },
  ];

  for (const p of products) {
    const created = await prisma.product.create({
      data: {
        slug: p.slug,
        name: p.name,
        description: p.description,
        brand: p.brand,
        category: p.category,
        priceCents: p.priceCents,
        currency: 'MXN',
        variants: {
          create: p.variants.map((v) => ({
            sku: v.sku,
            size: v.size,
            color: v.color,
            stock: v.stock,
            isActive: true,
          })),
        },
      },
    });

    // Create a placeholder image (later replaced with Cloudinary uploads)
    await prisma.image.create({
      data: {
        productId: created.id,
        url: 'https://placehold.co/800x800/png',
        alt: `${created.name} imagen`,
        sortOrder: 0,
      },
    });
  }

  console.log('Seed completed ✅');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    // Cierra Prisma y también el pool de PG (importante para que el proceso termine)
    await prisma.$disconnect();
    await pool.end();
  });
