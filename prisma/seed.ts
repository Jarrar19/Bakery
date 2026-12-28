const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.product.deleteMany()

  const products = [
    {
      name: "Berry Blast Donut",
      description: "Brioche donut dipped in glossy natural raspberry glaze with crushed berry crumbs.",
      price: 4.50,
      category: "Donut",
      image: "/images/donut-berry.jpg",
      popular: true,
    },
    {
      name: "Choco Glaze",
      description: "Slow-fermented brioche finished in rich dark chocolate ganache and crisp cocoa toppings.",
      price: 4.00,
      category: "Donut",
      image: "/images/donut-choco.jpg",
      popular: true,
    },
    {
      name: "Vanilla Bean Slice",
      description: "Tender vanilla sponge finished with a delicate sugar glaze and cultured butter crumb.",
      price: 6.50,
      category: "Cake",
      image: "/images/cake-vanilla.jpg",
      popular: true,
    },
    {
      name: "Almond Croissant",
      description: "72-hour laminated butter croissant baked golden to a crisp, honeycombed flake.",
      price: 5.00,
      category: "Pastry",
      image: "/images/croissant.jpg",
      popular: true,
    },
    {
      name: "Red Velvet Cupcake",
      description: "Velvety cocoa-berry cupcake topped with whipped cream frosting and fresh dark berries.",
      price: 3.75,
      category: "Cake",
      image: "/images/cupcake-red.jpg",
      popular: true,
    },
    {
      name: "Lemon Drizzle",
      description: "Tender citrus bundt cake drizzled with tangy lemon glaze and crushed dried berries.",
      price: 3.50,
      category: "Cake",
      image: "/images/cake-lemon.jpg",
      popular: true,
    },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product })
  }

  console.log('Database updated with 6 editorial items!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
