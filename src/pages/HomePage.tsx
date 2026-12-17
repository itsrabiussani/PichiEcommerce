import React, { useEffect, useState, lazy, Suspense } from 'react';
import { ProductWithVariants, Category, ComboPackage } from '../types/database';
import { fetchProducts, fetchCategories, fetchCombos } from '../lib/supabase';
import { optimizeImageUrl } from '../lib/image';
import { ProductCard } from '../components/ProductCard';
import { ComboPackageCard } from '../components/ComboPackageCard';

const ComboDetailModal = lazy(() =>
  import('../components/ComboDetailModal').then((m) => ({ default: m.ComboDetailModal }))
);
import { FlashSaleCountdown } from '../components/FlashSaleCountdown';
import { Button } from '../components/ui/Button';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useCart } from '../context/CartContext';
import { I18N } from '../constants/i18n';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  Gift,
  ChevronLeft,
  ChevronRight,
  Mail,
  CheckCircle,
  MapPin,
  Star,
  Zap,
  Award,
  Layers,
} from 'lucide-react';

interface HomePageProps {
  onSelectProduct: (product: ProductWithVariants) => void;
  onNavigateToCatalog: (catSlug?: string) => void;
  onNavigateToFlashSale?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onSelectProduct,
  onNavigateToCatalog,
  onNavigateToFlashSale,
}) => {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [combos, setCombos] = useState<ComboPackage[]>([]);
  const [selectedCombo, setSelectedCombo] = useState<ComboPackage | null>(null);
  const [loading, setLoading] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);

  const { addToCart, addComboToCart } = useCart();
  const [clearanceItems, setClearanceItems] = useState<any[]>([]);
  const [clearanceIndex, setClearanceIndex] = useState(0);

  const nextClearance = () => {
    if (clearanceItems.length <= 1) return;
    setClearanceIndex((prev) => (prev + 1) % clearanceItems.length);
  };

  const prevClearance = () => {
    if (clearanceItems.length <= 1) return;
    setClearanceIndex((prev) => (prev === 0 ? clearanceItems.length - 1 : prev - 1));
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [prods, cats, cmbs] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchCombos(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setCombos(cmbs);
      setLoading(false);
    }
    loadData();

    const defaultClearance = [
      {
        id: 'clr-1',
        name: 'Silk Blend Festival Kurti Collection',
        originalPrice: 3800,
        clearancePrice: 1520,
        discountPercent: 60,
        stockRemaining: 7,
        imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'clr-2',
        name: 'Embroidered Cotton Panjabi Season End',
        originalPrice: 4500,
        clearancePrice: 1800,
        discountPercent: 60,
        stockRemaining: 5,
        imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
      },
    ];

    try {
      const saved = localStorage.getItem('pichipie_admin_clearance');
      if (saved) {
        const parsed = JSON.parse(saved);
        setClearanceItems(Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultClearance);
      } else {
        setClearanceItems(defaultClearance);
      }
    } catch {
      setClearanceItems(defaultClearance);
    }
  }, []);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubmitted(true);
      setTimeout(() => setNewsletterSubmitted(false), 5000);
      setNewsletterEmail('');
    }
  };

  const parentCategories = categories.filter((c) => c.parent_category === null);
  const newArrivals = products.slice(0, 8);
  const bestSellers = products.length > 8 ? products.slice(8, 16) : products.slice(0, 8);

  return (
    <div className="space-y-20 pb-20">
      {/* SECTION 1: WARM EDITORIAL HERO */}
      <section className="border-b border-[#1A1A1A]/10 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Editorial Copy & Primary Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E2A2B]">
                <span className="w-6 h-px bg-[#9E2A2B]" aria-hidden="true" />
                <span>Dhaka Craft &amp; Contemporary Lifestyle</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1A1A1A] tracking-tight leading-[1.08]">
                Handwoven Jamdani, curated beauty, and daily essentials
              </h1>

              <p className="text-base sm:text-lg text-[#4A4742] max-w-xl leading-relaxed">
                True-to-color Bangladeshi weaves, Reshmi glass bangles, organic linen menswear, and reliable GaN tech delivered across all 64 districts with Cash on Delivery.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  size="lg"
                  variant="primary"
                  onClick={() => onNavigateToCatalog()}
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  Shop Collection
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    const el = document.getElementById('combo-deals-section');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  icon={<Gift className="w-4 h-4 text-[#9E2A2B]" />}
                >
                  Explore Gift Combos
                </Button>
              </div>

              {/* Clean 4-item Value Strip */}
              <div className="pt-8 mt-4 grid grid-cols-2 sm:grid-cols-4 gap-5 border-t border-[#1A1A1A]/10">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]">
                    <Truck className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                    <span>64 Districts</span>
                  </div>
                  <p className="text-[11px] text-[#767168]">24–48h express courier</p>
                </div>

                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]">
                    <Award className="w-4 h-4 text-[#B58938]" aria-hidden="true" />
                    <span>Authentic Weave</span>
                  </div>
                  <p className="text-[11px] text-[#767168]">Direct artisan sourcing</p>
                </div>

                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]">
                    <ShieldCheck className="w-4 h-4 text-[#1F6F50]" aria-hidden="true" />
                    <span>Cash on Delivery</span>
                  </div>
                  <p className="text-[11px] text-[#767168]">Free over ৳2,000</p>
                </div>

                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]">
                    <RefreshCw className="w-4 h-4 text-[#4A4742]" aria-hidden="true" />
                    <span>7-Day Exchange</span>
                  </div>
                  <p className="text-[11px] text-[#767168]">Straightforward returns</p>
                </div>
              </div>
            </div>

            {/* Right: Crisp Framed Editorial Feature Photo */}
            <div className="lg:col-span-5">
              <div className="bg-white p-3 rounded-2xl border border-[#1A1A1A]/12 shadow-[0_24px_48px_-20px_rgba(26,26,26,0.16)]">
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[#F3EFE8]">
                  <img
                    src={optimizeImageUrl(
                      'https://images.unsplash.com/photo-1610030469983-98e550d6193c',
                      900,
                      80
                    )}
                    alt="Royal Katan Silk Party Saree"
                    className="w-full h-full object-cover"
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>

                <div className="pt-3.5 pb-1 px-1 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium text-[#767168]">Featured Weave</p>
                    <p className="font-serif text-base font-semibold text-[#1A1A1A]">
                      Royal Katan Silk Party Saree
                    </p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <span className="text-base font-semibold text-[#9E2A2B] block">৳6,500</span>
                    <button
                      type="button"
                      onClick={() => onNavigateToCatalog('saree')}
                      className="text-[11px] font-medium text-[#4A4742] hover:text-[#1A1A1A] underline underline-offset-4 cursor-pointer"
                    >
                      View sarees
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: BROWSE BY DEPARTMENT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionHeading
            badge="Departments"
            badgeIcon={<Layers className="w-3.5 h-3.5" />}
            title="Shop by Department"
            subtitle="Explore handwoven sarees, glass bangles, tailored menswear, and everyday tech"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigateToCatalog()}
            icon={<ArrowRight className="w-3.5 h-3.5" />}
          >
            All Categories
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {parentCategories.map((parentCat) => {
            const subCats = categories.filter((c) => c.parent_category === parentCat.id);
            return (
              <div
                key={parentCat.id}
                className="p-5 rounded-2xl bg-white border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/25 transition-[border-color,box-shadow] duration-200 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#1A1A1A] leading-snug">
                        {parentCat.name}
                      </h3>
                      <p className="text-[11px] text-[#767168] mt-0.5 tabular-nums">
                        {subCats.length} sub-collections
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateToCatalog(parentCat.slug)}
                      aria-label={`Explore ${parentCat.name}`}
                      className="p-2 rounded-lg bg-[#F3EFE8] hover:bg-[#1A1A1A] text-[#1A1A1A] hover:text-[#FAF8F5] transition-colors cursor-pointer shrink-0"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {subCats.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => onNavigateToCatalog(sub.slug)}
                        className="px-2.5 py-1 rounded-md bg-[#FAF8F5] hover:bg-[#9E2A2B] border border-[#1A1A1A]/10 hover:border-[#9E2A2B] text-[11px] font-medium text-[#4A4742] hover:text-[#FAF8F5] transition-colors cursor-pointer"
                      >
                        {sub.name.replace(/ & .*/, '')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#1A1A1A]/8 flex items-center justify-between text-[11px] text-[#767168]">
                  <span>Cash on Delivery</span>
                  <span className="text-[#1F6F50] font-medium">Available</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: FLASH SALE BAND */}
      <section id="flash-sale-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 sm:p-10 rounded-3xl bg-[#F3EFE8] border border-[#1A1A1A]/10 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Limited Time Offer</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight">
                Up to 25% Off Flash Deals
              </h2>
              <p className="text-sm text-[#4A4742] max-w-xl">
                Selected Dhakai sarees, linen shirts, and 65W GaN chargers at seasonal markdowns.
              </p>
            </div>

            <FlashSaleCountdown variant="light" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.slice(0, 4).map((product) => {
              const flashPrice = Math.round(product.base_price * 0.75);
              const claimedPct = 78 + (product.id.charCodeAt(product.id.length - 1) % 15);
              const itemsLeft = Math.max(3, 20 - Math.floor(claimedPct / 5));

              return (
                <article
                  key={`flash-${product.id}`}
                  className="group rounded-2xl bg-white border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/25 p-3.5 transition-[border-color,box-shadow] duration-200 flex flex-col justify-between"
                >
                  <div
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-square rounded-xl overflow-hidden bg-[#FAF8F5] cursor-pointer"
                  >
                    <img
                      src={optimizeImageUrl(product.images?.[0], 480, 75)}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-[#9E2A2B] text-[#FAF8F5] text-[10px] font-semibold px-2.5 py-1 rounded-md tabular-nums">
                      25% OFF
                    </span>
                  </div>

                  <div className="pt-3.5 space-y-2.5">
                    <h3
                      onClick={() => onSelectProduct(product)}
                      className="text-sm font-semibold text-[#1A1A1A] line-clamp-1 hover:text-[#9E2A2B] transition-colors cursor-pointer"
                    >
                      {product.name}
                    </h3>

                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-base font-semibold text-[#9E2A2B]">
                        {I18N.formatBDT(flashPrice)}
                      </span>
                      <span className="text-xs text-[#767168] line-through">
                        {I18N.formatBDT(product.base_price)}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-medium tabular-nums">
                        <span className="text-[#9E2A2B]">{itemsLeft} left</span>
                        <span className="text-[#767168]">{claimedPct}% claimed</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#EAE4DA] overflow-hidden">
                        <div
                          className="h-full bg-[#9E2A2B] rounded-full"
                          style={{ width: `${claimedPct}%` }}
                        />
                      </div>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => onSelectProduct(product)}
                      className="w-full"
                    >
                      Claim Deal ({I18N.formatBDT(flashPrice)})
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>

          {onNavigateToFlashSale && (
            <div className="pt-2 flex justify-center">
              <Button
                variant="outline"
                size="md"
                onClick={onNavigateToFlashSale}
                icon={<ArrowRight className="w-4 h-4" />}
              >
                View All Flash Deals
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: SPECIAL COMBO PACKAGES */}
      <section id="combo-deals-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeading
          badge="Curated Sets"
          badgeIcon={<Gift className="w-3.5 h-3.5" />}
          title="Special Combo Packages"
          subtitle={I18N.sections.comboSubtitle}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {combos.map((combo) => (
            <ComboPackageCard
              key={combo.id}
              combo={combo}
              onAddComboToCart={addComboToCart}
              onViewComboDetail={(c) => setSelectedCombo(c)}
            />
          ))}
        </div>
      </section>

      {/* SECTION 5: NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionHeading
            badge="New Arrivals"
            title="Latest Additions"
            subtitle="Recent arrivals across Dhakai handloom, cosmetics, menswear, and electronics"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigateToCatalog()}
            icon={<ArrowRight className="w-4 h-4" />}
          >
            View Full Catalog
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 bg-[#F3EFE8] rounded-2xl border border-[#1A1A1A]/8" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
                onQuickAdd={(p) => addToCart(p, p.variants[0], 1)}
              />
            ))}
          </div>
        )}
      </section>

      {/* SECTION 6: CURATED EDITORIAL COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeading
          badge="Collections"
          title="Curated Departments"
          subtitle="Four signature worlds tailored for everyday life and festive occasions in Bangladesh"
          centered
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div
            onClick={() => onNavigateToCatalog('women')}
            className="md:col-span-12 lg:col-span-7 group relative h-[400px] rounded-2xl overflow-hidden border border-[#1A1A1A]/12 cursor-pointer flex flex-col justify-end p-8"
          >
            <img
              src={optimizeImageUrl('https://images.unsplash.com/photo-1617627143750-d86bc21e42bb', 1000, 75)}
              alt="Traditional Dhakai Jamdani and Royal Silk Sarees"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/90 via-[#1A1A1A]/40 to-transparent" />
            <div className="relative z-10 space-y-2.5 text-[#FAF8F5]">
              <span className="text-[11px] font-semibold text-[#E7C679]">Heritage &amp; Ethnic Wear</span>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold">
                Dhakai Jamdani &amp; Royal Silk Sarees
              </h3>
              <p className="text-xs sm:text-sm text-[#FAF8F5]/85 max-w-lg">
                Handwoven Jamdani sarees, 24-piece glass churi sets, and festive ensembles.
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold pt-1 underline underline-offset-4">
                <span>Explore Saree Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <div
            onClick={() => onNavigateToCatalog('men')}
            className="md:col-span-6 lg:col-span-5 group relative h-[400px] rounded-2xl overflow-hidden border border-[#1A1A1A]/12 cursor-pointer flex flex-col justify-end p-8"
          >
            <img
              src={optimizeImageUrl('https://images.unsplash.com/photo-1490578474895-699cd4e2cf59', 720, 75)}
              alt="Organic Linen Shirts and Watches"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/90 via-[#1A1A1A]/35 to-transparent" />
            <div className="relative z-10 space-y-2 text-[#FAF8F5]">
              <span className="text-[11px] font-semibold text-[#E7C679]">Menswear</span>
              <h3 className="font-serif text-2xl font-semibold">Organic Linen &amp; Watches</h3>
              <p className="text-xs text-[#FAF8F5]/85">
                Breathable summer shirts, stainless steel watches, and full-grain leather belts.
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold pt-1 underline underline-offset-4">
                <span>Shop Menswear</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <div
            onClick={() => onNavigateToCatalog('electronics')}
            className="md:col-span-6 lg:col-span-6 group relative h-[300px] rounded-2xl overflow-hidden border border-[#1A1A1A]/12 cursor-pointer flex flex-col justify-end p-7"
          >
            <img
              src={optimizeImageUrl('https://images.unsplash.com/photo-1526738549149-8e07eca6c147', 720, 75)}
              alt="65W GaN Fast Chargers and Desk Fans"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/90 via-[#1A1A1A]/40 to-transparent" />
            <div className="relative z-10 space-y-1.5 text-[#FAF8F5]">
              <span className="text-[11px] font-semibold text-[#E7C679]">Tech &amp; Lifestyle</span>
              <h3 className="font-serif text-2xl font-semibold">65W GaN Chargers &amp; Silent Fans</h3>
              <p className="text-xs text-[#FAF8F5]/85">
                Dual-port USB-C charging, rechargeable desk fans, and solar lighting.
              </p>
            </div>
          </div>

          <div
            onClick={() => onNavigateToCatalog('lipstick')}
            className="md:col-span-12 lg:col-span-6 group relative h-[300px] rounded-2xl overflow-hidden border border-[#1A1A1A]/12 cursor-pointer flex flex-col justify-end p-7"
          >
            <img
              src={optimizeImageUrl('https://images.unsplash.com/photo-1586495777744-4413f21062fa', 720, 75)}
              alt="Matte Velvet Lipsticks and Palettes"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/90 via-[#1A1A1A]/40 to-transparent" />
            <div className="relative z-10 space-y-1.5 text-[#FAF8F5]">
              <span className="text-[11px] font-semibold text-[#E7C679]">Beauty &amp; Cosmetics</span>
              <h3 className="font-serif text-2xl font-semibold">Matte Velvet Lipsticks &amp; Palettes</h3>
              <p className="text-xs text-[#FAF8F5]/85">
                Transfer-proof liquid lipsticks, 12-shade palettes, and waterproof gel liners.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: BEST SELLERS (DISTINCT SLICE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionHeading
            badge="Customer Favorites"
            badgeIcon={<Star className="w-3.5 h-3.5" />}
            title="Popular Across Bangladesh"
            subtitle="Frequently ordered pieces across all 8 divisions"
          />
          <div className="inline-flex items-center gap-2 text-xs text-[#4A4742]">
            <MapPin className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
            <span>Cash on Delivery available nationwide</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard
              key={`bestseller-${product.id}`}
              product={product}
              onSelectProduct={onSelectProduct}
              onQuickAdd={(p) => addToCart(p, p.variants[0], 1)}
            />
          ))}
        </div>
      </section>

      {/* SECTION 8: SEASON CLEARANCE */}
      {clearanceItems.length > 0 && (
        <section id="clearance-sale-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#1A1A1A]/10 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold text-[#9E2A2B]">Archive Clearance</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1A1A]">
                  Season-End Reductions
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevClearance}
                  aria-label="Previous clearance items"
                  className="p-2 rounded-lg bg-[#FAF8F5] hover:bg-[#1A1A1A] border border-[#1A1A1A]/15 text-[#1A1A1A] hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextClearance}
                  aria-label="Next clearance items"
                  className="p-2 rounded-lg bg-[#FAF8F5] hover:bg-[#1A1A1A] border border-[#1A1A1A]/15 text-[#1A1A1A] hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {clearanceItems.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => onNavigateToCatalog()}
                  className={`rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/25 overflow-hidden flex flex-col cursor-pointer transition-colors ${
                    idx === clearanceIndex ? 'ring-1 ring-[#9E2A2B]/30' : ''
                  }`}
                >
                  <div className="relative h-40 bg-[#EAE4DA] overflow-hidden">
                    <img
                      src={optimizeImageUrl(item.imageUrl, 480, 75)}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="absolute top-2.5 right-2.5 bg-[#9E2A2B] text-[#FAF8F5] text-[10px] font-semibold px-2 py-0.5 rounded tabular-nums">
                      -{item.discountPercent}%
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <h3 className="text-xs font-semibold text-[#1A1A1A] line-clamp-1">
                      {item.name}
                    </h3>
                    <div className="flex items-baseline justify-between gap-2 tabular-nums">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-semibold text-[#9E2A2B]">
                          {I18N.formatBDT(item.clearancePrice)}
                        </span>
                        <span className="text-[11px] text-[#767168] line-through">
                          {I18N.formatBDT(item.originalPrice)}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#767168]">{item.stockRemaining} left</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 9: NEWSLETTER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-[#1A1A1A] text-[#FAF8F5] text-center space-y-5">
          <div className="max-w-xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E7C679]">
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Store Dispatches</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
              Receive 10% off your first order
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF8F5]/75 leading-relaxed">
              Seasonal Eid lookbooks, new Jamdani loom releases, and combo announcements.
            </p>
          </div>

          {newsletterSubmitted ? (
            <div className="p-3.5 bg-[#1F6F50]/20 border border-[#1F6F50]/50 rounded-xl max-w-md mx-auto text-[#FAF8F5] text-xs font-medium inline-flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#E7C679]" />
              <span>You are subscribed to PichiPie Store dispatches.</span>
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                required
                type="email"
                aria-label="Email address for newsletter"
                placeholder="you@example.com"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 bg-white/10 border border-white/20 focus:border-[#E7C679] rounded-xl px-4 py-2.5 text-xs text-[#FAF8F5] placeholder-[#FAF8F5]/50 focus:outline-none transition-colors"
              />
              <Button type="submit" variant="accent" size="md">
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </section>

      {selectedCombo && (
        <Suspense fallback={null}>
          <ComboDetailModal
            combo={selectedCombo}
            onClose={() => setSelectedCombo(null)}
            onAddComboToCart={addComboToCart}
          />
        </Suspense>
      )}
    </div>
  );
};
