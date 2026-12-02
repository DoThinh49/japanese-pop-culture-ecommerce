import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Sparkles, ShieldCheck, Truck, Clock, ArrowRight, Star } from 'lucide-react';
import HeroSlider, { HeroSlideProduct } from '@/components/home/HeroSlider';

interface ProductItem extends HeroSlideProduct {
  avgRating?: string | number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function fetchHomeData(): Promise<{
  featured: ProductItem[];
  preorders: ProductItem[];
  inStock: ProductItem[];
}> {
  try {
    const [featRes, preRes, stockRes] = await Promise.all([
      fetch(`${API_BASE}/products/featured`, { cache: 'no-store' }),
      fetch(`${API_BASE}/products?status=PRE_ORDER&limit=4`, { cache: 'no-store' }),
      fetch(`${API_BASE}/products?status=IN_STOCK&limit=8&sortBy=newest`, { cache: 'no-store' }),
    ]);

    const [featJson, preJson, stockJson] = await Promise.all([
      featRes.ok ? featRes.json() : { data: [] },
      preRes.ok ? preRes.json() : { data: { products: [] } },
      stockRes.ok ? stockRes.json() : { data: { products: [] } },
    ]);

    return {
      featured: featJson.data || [],
      preorders: preJson.data?.products || [],
      inStock: stockJson.data?.products || [],
    };
  } catch {
    return { featured: [], preorders: [], inStock: [] };
  }
}

function ProductGridCard({ item }: { item: ProductItem }) {
  const hasDiscount =
    item.originalPrice && Number(item.originalPrice) > Number(item.price);
  const discountPct = hasDiscount
    ? Math.round(
        ((Number(item.originalPrice) - Number(item.price)) / Number(item.originalPrice)) * 100
      )
    : 0;

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-red-100 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Product Image */}
      <Link
        href={`/products/${item.slug}`}
        className="relative aspect-[4/5] bg-gray-50 overflow-hidden block"
      >
        <Image
          src={item.images?.[0]?.imageUrl || '/images/products/gojo-shibuya.jpg'}
          alt={item.name}
          fill
          className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
        />

        {/* Status Badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {item.status === 'PRE_ORDER' ? (
            <span className="px-2.5 py-1 bg-amber-500 text-white text-[10px] font-black rounded-md tracking-wider uppercase shadow-md">
              Pre-order
            </span>
          ) : (
            <span className="px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded-md tracking-wider uppercase shadow-md">
              Có sẵn
            </span>
          )}
        </div>

        {/* Discount Tag */}
        {discountPct > 0 && (
          <span className="absolute top-3 right-3 px-2 py-0.5 bg-red-600 text-white text-[10px] font-black rounded-md shadow-md">
            -{discountPct}%
          </span>
        )}

        {item.scale && (
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-black/65 backdrop-blur-sm text-white text-[10px] rounded">
            {item.scale}
          </span>
        )}
      </Link>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-red-600 truncate">
            {item.manufacturer?.name || item.series?.name || item.category?.name}
          </p>
          <Link href={`/products/${item.slug}`} className="block">
            <h3 className="font-semibold text-xs text-gray-900 line-clamp-2 group-hover:text-red-600 transition-colors">
              {item.name}
            </h3>
          </Link>
        </div>

        <div className="space-y-2 pt-2 border-t border-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base font-black text-red-600">
                {Number(item.price).toLocaleString('vi-VN')} đ
              </p>
              {hasDiscount && (
                <p className="text-[11px] text-gray-400 line-through">
                  {Number(item.originalPrice).toLocaleString('vi-VN')} đ
                </p>
              )}
            </div>
            <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{item.avgRating || '5.0'}</span>
            </div>
          </div>

          <Link
            href={`/products/${item.slug}`}
            className="w-full bg-gray-900 group-hover:bg-red-600 text-white text-xs font-bold py-2 rounded-lg text-center block transition-colors shadow-sm"
          >
            {item.status === 'PRE_ORDER' ? 'Đặt trước ngay' : 'Xem chi tiết'}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default async function HomePage() {
  const { featured, preorders, inStock } = await fetchHomeData();

  const categories = [
    {
      name: 'Mô hình & Figure',
      slug: 'mo-hinh-figure',
      count: 'Scale, Nendoroid, Pop Up',
      image: '/images/products/rem-neon-city.jpg',
    },
    {
      name: 'Manga & Light Novel',
      slug: 'manga-light-novel',
      count: 'Bản quyền & Artbook',
      image: '/images/products/one-piece-vol-100.jpg',
    },
    {
      name: 'Phụ kiện & Standee',
      slug: 'phu-kien-suu-tam',
      count: 'Acrylic, Huy hiệu, Shikishi',
      image: '/images/categories/standee-v2.jpg',
    },
    {
      name: 'Gunpla & Model Kit',
      slug: 'gunpla-model-kit',
      count: 'HG, RG, MG chính hãng Bandai',
      image: '/images/categories/gunpla.jpg',
    },
    {
      name: 'Thời trang',
      slug: 'thoi-trang',
      count: 'Hoodie, Graphic Tee & Haori',
      image: '/images/products/pochita-tee.jpg',
    },
  ];

  const popularSeries = [
    { name: 'Sousou no Frieren', slug: 'frieren-beyond-journeys-end', tag: 'Hot Trend' },
    { name: 'Jujutsu Kaisen', slug: 'jujutsu-kaisen', tag: 'Shounen' },
    { name: 'One Piece', slug: 'one-piece', tag: 'Huyền thoại' },
    { name: 'Spy x Family', slug: 'spy-x-family', tag: 'Gia đình' },
    { name: 'Re:ZERO', slug: 're-zero', tag: 'Isekai' },
    { name: 'Chainsaw Man', slug: 'chainsaw-man', tag: 'Dark Fantasy' },
    { name: 'Hatsune Miku', slug: 'vocaloid-hatsune-miku', tag: 'Vocaloid' },
    { name: 'Mobile Suit Gundam', slug: 'mobile-suit-gundam', tag: 'Mecha' },
  ];

  return (
    <div className="space-y-12 pb-16">
      {/* 1. Hero Carousel Banner (Good Smile Store Style) */}
      <HeroSlider slides={featured} />

      {/* 2. Feature Badges */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-gray-900">100% Chính Hãng</h4>
              <p className="text-[11px] text-gray-500">Nguyên seal từ Nhật Bản</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-gray-900">Đặt Trước Dễ Dàng</h4>
              <p className="text-[11px] text-gray-500">Đảm bảo giữ suất chính hãng</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-gray-900">Freeship Đơn Lớn</h4>
              <p className="text-[11px] text-gray-500">Miễn phí ship từ 1 triệu</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-gray-900">Đóng Gói An Toàn</h4>
              <p className="text-[11px] text-gray-500">Bọc chống sốc nhiều lớp</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="inline-block text-[11px] font-bold text-red-600 tracking-wider uppercase mb-1">
              Category
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Danh Mục Nổi Bật</h2>
          </div>
          <Link
            href="/products"
            className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
          >
            <span>Tất cả sản phẩm</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 hover:border-red-200 transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[4/5] w-full bg-gray-50 overflow-hidden">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3.5 bg-white border-t border-gray-100 flex-1 flex flex-col justify-center">
                <h3 className="font-bold text-xs sm:text-sm text-gray-900 group-hover:text-red-600 transition-colors flex items-center justify-between gap-1">
                  <span className="truncate">{cat.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Pre-orders Section (Good Smile Style) */}
      {preorders.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-end justify-between">
            <div>
              <div className="inline-block text-[11px] font-bold text-amber-600 tracking-wider uppercase mb-1">
                Pre-orders
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                Đang Mở Đặt Trước Chính Hãng
              </h2>
            </div>
            <Link
              href="/products?status=PRE_ORDER"
              className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1"
            >
              <span>Xem tất cả Pre-order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {preorders.map((item) => (
              <ProductGridCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* 5. Shop by Series */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <div className="inline-block text-[11px] font-bold text-red-600 tracking-wider uppercase mb-1">
              Series
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              Vũ Trụ Anime Nổi Bật
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {popularSeries.map((ser) => (
            <Link
              key={ser.slug}
              href={`/products?series=${ser.slug}`}
              className="group p-4 bg-white hover:bg-red-50/50 rounded-2xl border border-gray-100 hover:border-red-200 shadow-xs hover:shadow-md transition-all flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-bold text-red-600 uppercase tracking-wider">
                  {ser.tag}
                </span>
                <p className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-red-600 truncate transition-colors">
                  {ser.name}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* 6. New & In-Stock Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="inline-block text-[11px] font-bold text-emerald-600 tracking-wider uppercase mb-1">
              New Arrivals
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              Sản Phẩm Mới & Có Sẵn
            </h2>
          </div>
          <Link
            href="/products?status=IN_STOCK"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>Xem tất cả có sẵn</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {inStock.map((item) => (
            <ProductGridCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
