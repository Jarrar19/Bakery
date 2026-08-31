const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.product.deleteMany()

  const products = [
    {
      name: "Berry Blast Donut",
      description: "A ring of pink perfection.",
      price: 4.50,
      category: "Donut",
      image: "/donut-pink.png",
      popular: true,
    },
    {
      name: "Choco Glaze",
      description: "Rich dark chocolate.",
      price: 4.00,
      category: "Donut",
      image: "/donut-choco.png",
      popular: true,
    },
    {
      name: "Vanilla Bean Slice",
      description: "Creamy vanilla custard.",
      price: 6.50,
      category: "Cake",
      image: "/cake-vanilla.png",
      popular: true, // Changed to true so it shows up!
    },
    {
      name: "Almond Croissant",
      description: "Buttery and flaky.",
      price: 5.00,
      category: "Pastry",
      image: "/croissant.png",
      popular: true,
    },
    // --- Adding the missing two back ---
    {
      name: "Red Velvet Cupcake",
      description: "Classic red velvet.",
      price: 3.75,
      category: "Cake",
      image: "/cupcake-red.png", // Make sure you have this image or use a placeholder
      popular: true,
    },
    {
      name: "Lemon Drizzle",
      description: "Zesty lemon cake.",
      price: 3.50,
      category: "Cake",
      image: "/cake-lemon.png", // Make sure you have this image
      popular: true,
    }
  ];

  for (const product of products) {
    await prisma.product.create({ data: product })
  }

  console.log('🍩 Database updated with 6 items!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })