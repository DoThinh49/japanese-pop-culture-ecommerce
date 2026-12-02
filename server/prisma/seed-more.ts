import { PrismaClient, ProductCondition, ProductStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌸 Adding anime girl figures & Manga/Light Novel products...");

  const catFigure = await prisma.category.findUniqueOrThrow({ where: { slug: "mo-hinh-figure" } });
  const catManga = await prisma.category.findUniqueOrThrow({ where: { slug: "manga-light-novel" } });

  const mfgGoodSmile = await prisma.manufacturer.findUniqueOrThrow({ where: { slug: "good-smile-company" } });
  const mfgKotobukiya = await prisma.manufacturer.findUniqueOrThrow({ where: { slug: "kotobukiya" } });
  const mfgEstream = await prisma.manufacturer.findUniqueOrThrow({ where: { slug: "estream-shibuya-scramble" } });
  const mfgBandai = await prisma.manufacturer.findUniqueOrThrow({ where: { slug: "bandai-spirits" } });

  // Upsert popular anime series
  const seriesFrieren = await prisma.series.upsert({
    where: { slug: "frieren-beyond-journeys-end" },
    update: {},
    create: {
      name: "Sousou no Frieren (Pháp Sư Tiễn Táng)",
      slug: "frieren-beyond-journeys-end",
      origin: "Manga / Anime",
      releaseYear: 2020,
      description: "Hành trình chiêm nghiệm cuộc sống của nữ pháp sư Elf Frieren sau khi đánh bại Ma Vương.",
    },
  });

  const seriesChainsaw = await prisma.series.upsert({
    where: { slug: "chainsaw-man" },
    update: {},
    create: {
      name: "Chainsaw Man (Người Cưa)",
      slug: "chainsaw-man",
      origin: "Manga / Anime",
      releaseYear: 2018,
      description: "Siêu phẩm dark fantasy hành động của tác giả Tatsuki Fujimoto.",
    },
  });

  const seriesReZero = await prisma.series.upsert({
    where: { slug: "re-zero" },
    update: {},
    create: {
      name: "Re:ZERO - Bắt Đầu Lại Ở Thế Giới Khác",
      slug: "re-zero",
      origin: "Light Novel / Anime",
      releaseYear: 2012,
      description: "Series Isekai nổi tiếng với hai chị em hầu gái Rem & Ram cùng Emilia.",
    },
  });

  const seriesVocaloid = await prisma.series.upsert({
    where: { slug: "vocaloid-hatsune-miku" },
    update: {},
    create: {
      name: "Hatsune Miku (Vocaloid)",
      slug: "vocaloid-hatsune-miku",
      origin: "Vocaloid / Music",
      releaseYear: 2007,
      description: "Ca sĩ ảo huyền thoại của Nhật Bản với hàng ngàn mẫu figure nghệ thuật.",
    },
  });

  const seriesOshi = await prisma.series.upsert({
    where: { slug: "oshi-no-ko" },
    update: {},
    create: {
      name: "Oshi no Ko (Đứa Con Của Thần Tượng)",
      slug: "oshi-no-ko",
      origin: "Manga / Anime",
      releaseYear: 2020,
      description: "Câu chuyện hậu trường giới giải trí Nhật Bản xoay quanh idol Ai Hoshino.",
    },
  });

  const seriesLycoris = await prisma.series.upsert({
    where: { slug: "lycoris-recoil" },
    update: {},
    create: {
      name: "Lycoris Recoil",
      slug: "lycoris-recoil",
      origin: "Original Anime",
      releaseYear: 2022,
      description: "Anime hành động nổi tiếng về bộ đôi đặc vụ nữ Chisato và Takina.",
    },
  });

  const newProducts = [
    {
      name: "Mô hình Frieren 1/7 Madhouse x Design COCO - Sousou no Frieren",
      slug: "mo-hinh-frieren-1-7-madhouse-design-coco",
      sku: "FIG-FRN-001",
      description:
        "Scale Figure 1/7 chính hãng tái hiện nữ pháp sư Elf Frieren cầm quyền trượng cùng hiệu ứng ma thuật ánh sáng tinh xảo và đế đá hoa văn cổ điển.",
      price: 4950000,
      originalPrice: 5400000,
      depositPercentage: 35,
      stockQuantity: 12,
      condition: ProductCondition.NEW_SEALED,
      scale: "1/7",
      material: "PVC, ABS",
      heightCm: 24.5,
      status: ProductStatus.PRE_ORDER,
      isFeatured: true,
      categoryId: catFigure.id,
      seriesId: seriesFrieren.id,
      manufacturerId: mfgGoodSmile.id,
      avgRating: 5.0,
      reviewCount: 4,
      imageUrl: "https://images.unsplash.com/photo-1613376023733-0a73315d9b06?w=800",
    },
    {
      name: "Mô hình Rem 1/7 Neon City Ver. - Re:ZERO (SHIBUYA SCRAMBLE)",
      slug: "mo-hinh-rem-1-7-neon-city-shibuya-scramble",
      sku: "FIG-REZ-REM-002",
      description:
        "Phiên bản Neon City cực hiếm của Rem với trang phục cyberpunk ánh neon hồng xanh nổi bật, hiệu ứng đế thành phố tương lai siêu chi tiết từ eStream.",
      price: 6800000,
      originalPrice: 7500000,
      depositPercentage: 40,
      stockQuantity: 8,
      condition: ProductCondition.NEW_SEALED,
      scale: "1/7",
      material: "PVC, ABS, Resin",
      heightCm: 27.0,
      status: ProductStatus.PRE_ORDER,
      isFeatured: true,
      categoryId: catFigure.id,
      seriesId: seriesReZero.id,
      manufacturerId: mfgEstream.id,
      avgRating: 4.9,
      reviewCount: 7,
      imageUrl: "https://images.unsplash.com/photo-1580477667995-2b94f01c9516?w=800",
    },
    {
      name: "Mô hình Makima 1/7 Chainsaw Man - Good Smile Company Official",
      slug: "mo-hinh-makima-1-7-chainsaw-man-gsc",
      sku: "FIG-CSM-MKM-003",
      description:
        "Mô hình tỷ lệ 1/7 nhân vật Makima với áo choàng công sở đặc trưng, thần thái lạnh lùng cuốn hút cùng màu sơn cao cấp chuẩn Good Smile Company.",
      price: 5450000,
      originalPrice: 5900000,
      stockQuantity: 10,
      condition: ProductCondition.NEW_SEALED,
      scale: "1/7",
      material: "PVC, ABS",
      heightCm: 26.0,
      status: ProductStatus.IN_STOCK,
      isFeatured: true,
      categoryId: catFigure.id,
      seriesId: seriesChainsaw.id,
      manufacturerId: mfgGoodSmile.id,
      avgRating: 4.9,
      reviewCount: 9,
      imageUrl: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?w=800",
    },
    {
      name: "Mô hình Hatsune Miku 1/7 Land of the Eternal - Good Smile Company",
      slug: "mo-hinh-hatsune-miku-1-7-land-of-the-eternal",
      sku: "FIG-MIKU-004",
      description:
        "Figure Hatsune Miku trong bộ trang phục truyền thống cách điệu màu xanh ngọc bích bồng bềnh, kèm quạt giấy và phụ kiện hoa anh đào tinh tế.",
      price: 4200000,
      originalPrice: 4650000,
      stockQuantity: 14,
      condition: ProductCondition.NEW_SEALED,
      scale: "1/7",
      material: "PVC, ABS",
      heightCm: 25.0,
      status: ProductStatus.IN_STOCK,
      isFeatured: true,
      categoryId: catFigure.id,
      seriesId: seriesVocaloid.id,
      manufacturerId: mfgGoodSmile.id,
      avgRating: 5.0,
      reviewCount: 15,
      imageUrl: "https://images.unsplash.com/photo-1601850494422-3cf14624b0b3?w=800",
    },
    {
      name: "Mô hình Ai Hoshino 1/7 Stage Ver. - Oshi no Ko (Kotobukiya)",
      slug: "mo-hinh-ai-hoshino-1-7-stage-ver-oshi-no-ko",
      sku: "FIG-OSK-AI-005",
      description:
        "Thần tượng huyền thoại Ai Hoshino trên sân khấu với đôi mắt ngôi sao lấp lánh biểu tượng, váy idol nhiều tầng và tư thế trình diễn sống động.",
      price: 3650000,
      originalPrice: 3990000,
      stockQuantity: 18,
      condition: ProductCondition.NEW_SEALED,
      scale: "1/7",
      material: "PVC, ABS",
      heightCm: 21.5,
      status: ProductStatus.IN_STOCK,
      isFeatured: false,
      categoryId: catFigure.id,
      seriesId: seriesOshi.id,
      manufacturerId: mfgKotobukiya.id,
      avgRating: 4.8,
      reviewCount: 6,
      imageUrl: "https://images.unsplash.com/photo-1541562232579-512a21360020?w=800",
    },
    {
      name: "Mô hình Chisato Nishikigi 1/7 Café LycoReco - Lycoris Recoil",
      slug: "mo-hinh-chisato-nishikigi-1-7-lycoris-recoil",
      sku: "FIG-LYC-CHS-006",
      description:
        "Cô nàng Chisato năng động trong đồng phục đỏ đặc trưng của quán Café LycoReco, kèm súng lục và đế trưng bày chính hãng.",
      price: 3250000,
      originalPrice: 3550000,
      stockQuantity: 16,
      condition: ProductCondition.NEW_SEALED,
      scale: "1/7",
      material: "PVC, ABS",
      heightCm: 23.0,
      status: ProductStatus.IN_STOCK,
      isFeatured: false,
      categoryId: catFigure.id,
      seriesId: seriesLycoris.id,
      manufacturerId: mfgGoodSmile.id,
      avgRating: 4.9,
      reviewCount: 5,
      imageUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800",
    },
    {
      name: "Light Novel Re:ZERO - Bắt Đầu Lại Ở Thế Giới Khác (Combo Tập 1 - 5)",
      slug: "light-novel-re-zero-combo-tap-1-5",
      sku: "LN-REZ-001",
      description:
        "Trọn bộ Light Novel Re:ZERO 5 tập đầu bản quyền chính thức kèm bìa áo phụ Jacket màu và 5 postcard minh họa nhân vật Emilia, Rem, Ram.",
      price: 495000,
      originalPrice: 550000,
      stockQuantity: 45,
      condition: ProductCondition.NEW_SEALED,
      scale: "13x18cm (Bìa mềm)",
      material: "Giấy Bãi Bằng cao cấp",
      status: ProductStatus.IN_STOCK,
      isFeatured: false,
      categoryId: catManga.id,
      seriesId: seriesReZero.id,
      manufacturerId: mfgKotobukiya.id,
      avgRating: 4.9,
      reviewCount: 21,
      imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800",
    },
    {
      name: "Manga Sousou no Frieren (Pháp Sư Tiễn Táng) - Tập 12 Bản Giới Hạn",
      slug: "manga-sousou-no-frieren-tap-12-ban-gioi-han",
      sku: "MNG-FRN-012",
      description:
        "Truyện tranh Sousou no Frieren Tập 12 phiên bản đặc biệt đi kèm Mini Artbook màu 24 trang và bookmark nhựa trong hình Frieren & Fern.",
      price: 135000,
      originalPrice: 155000,
      stockQuantity: 80,
      condition: ProductCondition.NEW_SEALED,
      scale: "11.3x17.6cm",
      material: "Giấy in màu + Bìa áo",
      status: ProductStatus.IN_STOCK,
      isFeatured: false,
      categoryId: catManga.id,
      seriesId: seriesFrieren.id,
      manufacturerId: mfgBandai.id,
      avgRating: 5.0,
      reviewCount: 34,
      imageUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800",
    },
  ];

  for (const item of newProducts) {
    const { imageUrl, ...productData } = item;
    const existing = await prisma.product.findUnique({ where: { sku: item.sku } });
    if (existing) {
      console.log(`⏭️  Skipped existing SKU: ${item.sku}`);
      continue;
    }

    await prisma.product.create({
      data: {
        ...productData,
        images: {
          create: {
            imageUrl,
            isPrimary: true,
            sortOrder: 0,
          },
        },
      },
    });
    console.log(`✅ Created: ${item.name}`);
  }

  const totalProducts = await prisma.product.count();
  console.log(`🎉 Done! Total products in database: ${totalProducts}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
