import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ProductWithVariants, Category, ComboPackage } from '../types/database';
import { fetchProducts, fetchCategories, fetchCombos } from '../lib/supabase';

import { ProductCard } from '../components/ProductCard';
import { ComboPackageCard } from '../components/ComboPackageCard';
import { ComboDetailModal } from '../components/ComboDetailModal';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useCart } from '../context/CartContext';
import { I18N } from '../constants/i18n';
import {
  Sparkles,
  ArrowRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  Gift,
  ChevronLeft,
  ChevronRight,
  Mail,
  CheckCircle,
  Globe,
  MapPin,
  Heart,
  Star,
  Zap,
  Award,
  CheckCircle2,
  Flame,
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

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);

  // Carousel index
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Category carousel index & auto-slide
  const [catIndex, setCatIndex] = useState(0);

  // Flash sale countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 42, seconds: 18 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (categories.length === 0) return;
    const interval = setInterval(() => {
      setCatIndex((prev) => (prev + 1) % Math.max(1, categories.length - 4));
    }, 3500);
    return () => clearInterval(interval);
  }, [categories.length]);

  const nextCat = () => {
    setCatIndex((prev) => (prev + 1) % Math.max(1, categories.length - 4));
  };

  const prevCat = () => {
    setCatIndex((prev) => (prev === 0 ? Math.max(0, categories.length - 5) : prev - 1));
  };

  const { addToCart, addComboToCart } = useCart();
  const [clearanceItems, setClearanceItems] = useState<any[]>([]);
  const [clearanceIndex, setClearanceIndex] = useState(0);

  const nextClearance = () => {
    if (clearanceItems.length <= 4) return;
    setClearanceIndex((prev) => (prev + 1) % Math.max(1, clearanceItems.length - 3));
  };

  const prevClearance = () => {
    if (clearanceItems.length <= 4) return;
    setClearanceIndex((prev) => (prev === 0 ? Math.max(0, clearanceItems.length - 4) : prev - 1));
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
        if (Array.isArray(parsed) && parsed.length > 0) {
          setClearanceItems(parsed);
        } else {
          setClearanceItems(defaultClearance);
        }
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

  const nextCarousel = () => {
    setCarouselIndex((prev) => (prev + 1) % Math.max(1, products.length - 3));
  };

  const prevCarousel = () => {
    setCarouselIndex((prev) =>
      prev === 0 ? Math.max(0, products.length - 4) : prev - 1
    );
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="space-y-24 pb-20">
      
      {/* SECTION 1: WORLD CLASS E-COMMERCE HERO */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-4 pb-10">
        
        {/* Deep Atmospheric Ambient Lights */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/95 to-slate-950/80 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/90 z-10" />
          <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] bg-pink-600/20 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute bottom-0 right-10 w-[600px] h-[600px] bg-cyan-600/15 rounded-full blur-[160px] pointer-events-none" />
          <img 
            src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1920&q=80" 
            alt="Premium Dhakai Saree Showcase" 
            className="w-full h-full object-cover object-center opacity-25 scale-105"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-20">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"
          >
            
            {/* Left Column: Hero Content & Call to Actions */}
            <div className="lg:col-span-7 space-y-7">
              
              {/* Sleek Announcement Pill */}
              <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3">
                <Badge variant="neon" icon={<Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />} pulse>
                  EXCLUSIVE EID & SUMMER COLLECTION 2026
                </Badge>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-cyan-300 bg-cyan-950/60 border border-cyan-500/30">
                  <Zap className="w-3 h-3 text-cyan-400" />
                  Free Delivery Over ৳2,000
                </span>
              </motion.div>

              {/* World-Class Main Headline */}
              <motion.h1
                variants={itemVariants}
                className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.08]"
              >
                Discover Premium <br />
                <span className="text-pink-400">
                  Fashion & Lifestyle
                </span>{' '}
                <span className="text-cyan-300">in BD</span>
              </motion.h1>

              {/* Subheading Description */}
              <motion.p
                variants={itemVariants}
                className="text-base sm:text-lg text-slate-200 max-w-2xl font-medium leading-relaxed drop-shadow-md"
              >
                Explore Bangladesh’s finest handwoven Dhakai Jamdani sarees, royal Katan silk attire, executive men's apparel, and premium tech accessories.
              </motion.p>

              {/* Social Proof Rating Bar */}
              <motion.div variants={itemVariants} className="flex items-center gap-3 py-1">
                <div className="flex items-center gap-1.5 bg-slate-900/90 border border-emerald-500/30 px-3 py-1 rounded-full text-emerald-300 text-xs font-bold shadow-md">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>100% Genuine Artisan Quality Guaranteed</span>
                </div>
              </motion.div>

              {/* Call-To-Action Buttons */}
              <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4 pt-1">
                <Button
                  size="lg"
                  onClick={() => onNavigateToCatalog()}
                  icon={<ArrowRight className="w-4 h-4" />}
                  className="bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 text-white font-black shadow-[0_0_30px_rgba(236,72,153,0.35)] border border-white/20"
                >
                  Shop New Collection
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    const el = document.getElementById('combo-deals-section');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  icon={<Gift className="w-4 h-4 text-pink-400" />}
                  className="backdrop-blur-md bg-white/10 hover:bg-white/20 text-white font-bold border border-white/20 shadow-lg"
                >
                  Explore Combo Deals
                </Button>
              </motion.div>

              {/* World-Class Feature Cards Grid */}
              <motion.div
                variants={itemVariants}
                className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-800/80"
              >
                {/* Feature 1 */}
                <div className="p-3 rounded-2xl bg-slate-900/60 backdrop-blur-md border border-slate-800 hover:border-cyan-500/40 transition-all duration-300 group">
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <Truck className="w-4 h-4 text-cyan-400" />
                  </div>
                  <h4 className="text-xs font-bold text-white">64 District Delivery</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Fast 24-48h courier</p>
                </div>

                {/* Feature 2 */}
                <div className="p-3 rounded-2xl bg-slate-900/60 backdrop-blur-md border border-slate-800 hover:border-purple-500/40 transition-all duration-300 group">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <Award className="w-4 h-4 text-purple-400" />
                  </div>
                  <h4 className="text-xs font-bold text-white">100% Authentic</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Heritage weaving</p>
                </div>

                {/* Feature 3 */}
                <div className="p-3 rounded-2xl bg-slate-900/60 backdrop-blur-md border border-slate-800 hover:border-pink-500/40 transition-all duration-300 group">
                  <div className="w-8 h-8 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <ShieldCheck className="w-4 h-4 text-pink-400" />
                  </div>
                  <h4 className="text-xs font-bold text-white">Cash on Delivery</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Pay on parcel arrival</p>
                </div>

                {/* Feature 4 */}
                <div className="p-3 rounded-2xl bg-slate-900/60 backdrop-blur-md border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 group">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <RefreshCw className="w-4 h-4 text-emerald-400" />
                  </div>
                  <h4 className="text-xs font-bold text-white">7-Day Swap</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Hassle-free return</p>
                </div>
              </motion.div>

            </div>

            {/* Right Column: World-Class Interactive Glassmorphism Visual Showcase */}
            <motion.div variants={itemVariants} className="lg:col-span-5 relative mt-6 lg:mt-0">
              <div className="relative w-full aspect-[4/5] sm:aspect-[1/1] lg:aspect-[4/5] rounded-3xl overflow-hidden border border-white/15 shadow-[0_0_50px_rgba(168,85,247,0.25)] bg-slate-900/40 backdrop-blur-md p-3.5 group">
                
                {/* Main Hero Card Image */}
                <img 
                  src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80" 
                  alt="Royal Dhakai Katan Saree" 
                  className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-700"
                />
                
                {/* Gradient Overlay for card text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent rounded-2xl pointer-events-none" />

                {/* Top-Left Floating Glass Card: Trending Showcase */}
                <div className="absolute top-6 left-6 bg-slate-950/80 backdrop-blur-md border border-white/20 p-3.5 rounded-2xl shadow-2xl max-w-[210px] transform -rotate-2 hover:rotate-0 transition-transform duration-300">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md">
                      <Heart className="w-3.5 h-3.5 fill-white" />
                    </div>
                    <div>
                      <p className="text-[9px] text-pink-400 font-extrabold uppercase tracking-wider">Top Trending</p>
                      <p className="text-xs font-black text-white line-clamp-1">Royal Katan Silk</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-emerald-300 font-semibold">
                    <Sparkles className="w-3 h-3 text-pink-400" />
                    <span>Authentic Dhakai Handloom</span>
                  </div>
                </div>

                {/* Top-Right Floating Trust Badge */}
                <div className="absolute top-6 right-6 bg-emerald-950/80 backdrop-blur-md border border-emerald-500/40 px-3 py-1.5 rounded-xl shadow-xl flex items-center gap-1.5 text-emerald-300 text-[10px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Verified Artisan</span>
                </div>

                {/* Bottom-Right Floating Price Badge */}
                <div className="absolute bottom-6 right-6 bg-slate-950/90 backdrop-blur-md border border-purple-500/40 p-4 rounded-2xl shadow-2xl flex items-center gap-3 transform rotate-1 hover:rotate-0 transition-transform duration-300">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                    <Sparkles className="w-5 h-5 text-pink-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Eid Special Price</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-black text-white">৳6,500</span>
                      <span className="text-xs text-slate-500 line-through">৳7,800</span>
                    </div>
                  </div>
                </div>

                {/* Bottom-Left Quick Buy Overlay Info */}
                <div className="absolute bottom-6 left-6 max-w-[200px] text-white space-y-1">
                  <p className="text-xs font-bold text-slate-200">Heritage Dhakai Weave</p>
                  <p className="text-[10px] text-slate-400">Includes unstitched designer blouse piece</p>
                </div>

              </div>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* SECTION 2: SINGLE ROW AUTO-ANIMATED CATEGORY CAROUSEL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        
        {/* Top Header Row with Title & Prev/Next Controls */}
        <div className="flex items-center justify-between gap-4">
          <SectionHeading
            badge="Category Carousel"
            badgeIcon={<Sparkles className="w-3.5 h-3.5 text-pink-400" />}
            title="Browse by Category"
            subtitle="Explore handpicked Dhakai sarees, cosmetics, executive apparel & smart gadgets"
          />

          {/* Carousel Next & Previous Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={prevCat}
              aria-label="Previous Category"
              className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-pink-500/60 text-slate-300 hover:text-white transition-all active:scale-95 shadow-md cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextCat}
              aria-label="Next Category"
              className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-pink-500/60 text-slate-300 hover:text-white transition-all active:scale-95 shadow-md cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Categories Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 py-2">
          {categories.filter((c) => c.parent_category === null).map((parentCat) => {
            const subCats = categories.filter((c) => c.parent_category === parentCat.id);
            return (
              <div
                key={parentCat.id}
                className="p-5 rounded-3xl bg-slate-900/80 backdrop-blur-md border border-slate-800 hover:border-pink-500/60 hover:bg-slate-900/95 space-y-4 shadow-xl hover:shadow-[0_12px_30px_rgba(236,72,153,0.18)] transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500/20 via-purple-500/20 to-cyan-500/20 border border-pink-500/30 group-hover:scale-105 transition-transform flex items-center justify-center text-pink-400">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <button
                      onClick={() => onNavigateToCatalog(parentCat.slug)}
                      className="text-[11px] font-black text-pink-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>

                  <div>
                    <h4 className="text-base font-black text-white group-hover:text-pink-300 transition-colors">
                      {parentCat.name}
                    </h4>
                    <p className="text-[11px] font-bold text-slate-400 mt-0.5">
                      {subCats.length} Sub-departments
                    </p>
                  </div>

                  {/* Subcategories Badges */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {subCats.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigateToCatalog(sub.slug);
                        }}
                        className="px-2.5 py-1 rounded-xl bg-slate-950/90 hover:bg-pink-600 border border-slate-800 hover:border-pink-400 text-[10px] font-bold text-slate-300 hover:text-white transition-all cursor-pointer"
                      >
                        {sub.name.replace(/ & .*/, '')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span>Cash on Delivery</span>
                  <span className="text-emerald-400">● In Stock</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FLASH SALE SECTION */}
      <section id="flash-sale-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-red-950/40 via-purple-950/60 to-slate-950 border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.15)] space-y-8 relative overflow-hidden">
          
          {/* Glowing Ambient Background Spotlights */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-600/10 rounded-full blur-[120px] pointer-events-none" />

          {/* Section Top Header & Live Countdown Timer */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black text-red-300 bg-red-950/80 border border-red-500/40 mb-3 shadow-md">
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-bounce" />
                <span>LIMITED TIME EID FLASH SALE</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                ⚡ Up To 35% Off Flash Deals
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl mt-1 leading-relaxed">
                Handpicked premium Dhakai sarees, organic linen shirts & 65W chargers at rock-bottom prices.
              </p>
            </div>

            {/* Live Ticking Countdown Box */}
            <div className="flex items-center gap-3 bg-slate-950/90 backdrop-blur-md p-4 rounded-2xl border border-red-500/30 shadow-xl shrink-0">
              <span className="text-xs font-black text-red-400 uppercase tracking-widest block mr-1">Ends In:</span>
              
              {/* Hours */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-red-600 to-pink-700 text-white font-black text-xl flex items-center justify-center shadow-lg border border-red-400/40">
                  {String(timeLeft.hours).padStart(2, '0')}
                </div>
                <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Hours</span>
              </div>
              <span className="text-xl font-black text-red-400 mb-4">:</span>

              {/* Minutes */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-red-600 to-pink-700 text-white font-black text-xl flex items-center justify-center shadow-lg border border-red-400/40">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </div>
                <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Mins</span>
              </div>
              <span className="text-xl font-black text-red-400 mb-4">:</span>

              {/* Seconds */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-red-600 to-pink-700 text-white font-black text-xl flex items-center justify-center shadow-lg border border-red-400/40 animate-pulse">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </div>
                <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Secs</span>
              </div>

            </div>
          </div>

          {/* Flash Deal Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {products.slice(0, 4).map((product) => {
              const flashPrice = Math.round(product.base_price * 0.75);
              const claimedPct = 78 + (product.id.charCodeAt(product.id.length - 1) % 15);
              const itemsLeft = Math.max(3, 20 - Math.floor(claimedPct / 5));

              return (
                <div
                  key={`flash-${product.id}`}
                  className="group rounded-2xl bg-slate-900/90 border border-red-500/20 hover:border-pink-500/70 p-4 transition-all duration-300 flex flex-col justify-between shadow-xl relative overflow-hidden"
                >
                  {/* Top Discount Pill */}
                  <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-red-600 to-pink-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-300" />
                    <span>25% OFF</span>
                  </div>

                  {/* Image */}
                  <div
                    onClick={() => onSelectProduct(product)}
                    className="aspect-square rounded-xl overflow-hidden bg-slate-950 cursor-pointer relative"
                  >
                    <img
                      src={product.images[0] || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Body & Stock Bar */}
                  <div className="pt-3 space-y-2">
                    <h3
                      onClick={() => onSelectProduct(product)}
                      className="text-sm font-black text-white line-clamp-1 group-hover:text-pink-300 transition-colors cursor-pointer"
                    >
                      {product.name}
                    </h3>

                    {/* Pricing */}
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-black text-white text-gradient-neon">
                        {I18N.formatBDT(flashPrice)}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 line-through">
                        {I18N.formatBDT(product.base_price)}
                      </span>
                    </div>

                    {/* Limited Stock Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-amber-400">🔥 Only {itemsLeft} left</span>
                        <span className="text-slate-400">{claimedPct}% claimed</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-red-500 rounded-full"
                          style={{ width: `${claimedPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Grab Deal Button */}
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => onSelectProduct(product)}
                      className="w-full mt-2 shadow-[0_0_20px_rgba(239,68,68,0.35)] cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="flex items-center gap-1.5 font-black text-xs">
                          <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300 animate-pulse" />
                          <span>Grab Flash Deal</span>
                        </span>
                        <span className="bg-white/20 text-white font-mono px-2 py-0.5 rounded-full text-[10px] font-black shadow-inner">
                          {I18N.formatBDT(product.base_price)}
                        </span>
                      </div>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* View All Flash Deals Outlet Button */}
          {onNavigateToFlashSale && (
            <div className="pt-6 text-center relative z-10 border-t border-red-500/20 flex items-center justify-center gap-4">
              <Button
                variant="neon"
                size="lg"
                onClick={onNavigateToFlashSale}
                className="shadow-xl shadow-red-600/30 cursor-pointer text-sm font-black"
              >
                <Zap className="w-4 h-4 text-slate-950 fill-slate-950 animate-bounce" />
                <span>View All Flash Deals Outlet (8 Exclusive Deals)</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </Button>
            </div>
          )}

        </div>
      </section>



      {/* SECTION 3: COMBO DEALS SECTION (Grid of Combo Package Cards) */}
      <section id="combo-deals-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-purple-950/40 via-slate-900/90 to-slate-950 border border-purple-500/30 shadow-2xl">
          <SectionHeading
            badge="Exclusive Bundles"
            badgeIcon={<Gift className="w-3.5 h-3.5 text-cyan-400" />}
            title="Special Combo Packages"
            subtitle={I18N.sections.comboSubtitle}
          />

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {combos.map((combo) => (
              <ComboPackageCard
                key={combo.id}
                combo={combo}
                onAddComboToCart={addComboToCart}
                onViewComboDetail={(c) => setSelectedCombo(c)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: NEW ARRIVALS (Scroll-Triggered Framer Motion Grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <SectionHeading
            badge="Fresh Drops"
            badgeIcon={<Sparkles className="w-3.5 h-3.5 text-pink-400" />}
            title="New Arrivals in BDT"
            subtitle="Explore our latest arrivals across fashion, beauty, and tech"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigateToCatalog()}
            icon={<ArrowRight className="w-4 h-4" />}
            className="hidden sm:inline-flex"
          >
            View Full Catalog
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-slate-900 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {products.slice(0, 8).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
                onQuickAdd={(p) => addToCart(p, p.variants[0], 1)}
              />
            ))}
          </motion.div>
        )}
      </section>

      {/* SECTION 5: SHOP BY CATEGORY FEATURE BANNERS (World-Class Bento Grid Redesign) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Featured Departments"
          badgeIcon={<Sparkles className="w-3.5 h-3.5 text-pink-400" />}
          title="Curated Collections"
          subtitle="Explore handpicked lifestyle categories tailored for Bangladesh"
          centered
        />

        <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Card 1: Featured Main Bento Card (Span 7 cols) */}
          <motion.div
            whileHover={{ y: -6 }}
            onClick={() => onNavigateToCatalog('women')}
            className="md:col-span-12 lg:col-span-7 group relative h-[420px] rounded-3xl overflow-hidden border border-pink-500/30 hover:border-pink-500 cursor-pointer shadow-2xl transition-all duration-500 flex flex-col justify-end p-8"
          >
            <img
              src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1200&q=80"
              alt="Women's Heritage & Sarees"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20" />
            
            {/* Top Badges */}
            <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10">
              <span className="px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-300 text-[11px] font-black tracking-wider uppercase backdrop-blur-md shadow-md">
                🌸 HERITAGE & ETHNIC FASHION
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-cyan-300 text-[11px] font-bold backdrop-blur-md">
                30+ Handcrafted Sarees
              </span>
            </div>

            {/* Bottom Details */}
            <div className="relative z-10 space-y-3">
              <h3 className="text-3xl sm:text-4xl font-black text-white group-hover:text-pink-300 transition-colors tracking-tight">
                Traditional Dhakai Jamdani & Royal Silk Sarees
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                Handwoven Jamdani saree sets, 24-piece glass churi bangles, and vibrant festive attire for special BD celebrations.
              </p>
              
              <div className="pt-2 flex items-center gap-3">
                <Button size="sm" variant="primary" icon={<ArrowRight className="w-4 h-4" />}>
                  Explore Saree Collection
                </Button>
                <span className="text-xs font-extrabold text-pink-400">Free Home Delivery</span>
              </div>
            </div>
          </motion.div>

          {/* Card 2: Men's Executive Apparel (Span 5 cols) */}
          <motion.div
            whileHover={{ y: -6 }}
            onClick={() => onNavigateToCatalog('men')}
            className="md:col-span-6 lg:col-span-5 group relative h-[420px] rounded-3xl overflow-hidden border border-cyan-500/30 hover:border-cyan-500 cursor-pointer shadow-2xl transition-all duration-500 flex flex-col justify-end p-8"
          >
            <img
              src="https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80"
              alt="Men's Executive Apparel"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20" />
            
            {/* Top Badges */}
            <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10">
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[11px] font-black tracking-wider uppercase backdrop-blur-md">
                👔 MEN'S EXECUTIVE
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-amber-300 text-[11px] font-bold backdrop-blur-md">
                100% Linen
              </span>
            </div>

            <div className="relative z-10 space-y-3">
              <h3 className="text-2xl font-black text-white group-hover:text-cyan-300 transition-colors">
                Organic Linen Shirts & Watches
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Breathable casual shirts, stainless steel watches, and full-grain leather formal belts.
              </p>
              
              <div className="pt-2">
                <Button size="sm" variant="outline" icon={<ArrowRight className="w-4 h-4" />}>
                  Shop Men's Wear
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Smart Electronics (Span 6 cols) */}
          <motion.div
            whileHover={{ y: -6 }}
            onClick={() => onNavigateToCatalog('electronics')}
            className="md:col-span-6 lg:col-span-6 group relative h-[320px] rounded-3xl overflow-hidden border border-purple-500/30 hover:border-purple-500 cursor-pointer shadow-2xl transition-all duration-500 flex flex-col justify-end p-7"
          >
            <img
              src="https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80"
              alt="Smart Electronics"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20" />
            
            <div className="absolute top-5 left-6 z-10">
              <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[11px] font-black tracking-wider uppercase backdrop-blur-md">
                ⚡ SMART ELECTRONICS & GADGETS
              </span>
            </div>

            <div className="relative z-10 space-y-2">
              <h3 className="text-2xl font-black text-white group-hover:text-purple-300 transition-colors">
                65W GaN Fast Chargers & Desk Fans
              </h3>
              <p className="text-xs text-slate-300">
                High-efficiency USB-C chargers, rechargeable silent desk fans, and solar outdoor motion lights.
              </p>
              <div className="pt-1">
                <Button size="sm" variant="outline" icon={<ArrowRight className="w-4 h-4" />}>
                  Explore Tech Deals
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Card 4: Beauty & Cosmetics (Span 6 cols) */}
          <motion.div
            whileHover={{ y: -6 }}
            onClick={() => onNavigateToCatalog('beauty')}
            className="md:col-span-12 lg:col-span-6 group relative h-[320px] rounded-3xl overflow-hidden border border-amber-500/30 hover:border-amber-500 cursor-pointer shadow-2xl transition-all duration-500 flex flex-col justify-end p-7"
          >
            <img
              src="https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80"
              alt="Velvet Cosmetics"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20" />
            
            <div className="absolute top-5 left-6 z-10">
              <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-black tracking-wider uppercase backdrop-blur-md">
                💄 BEAUTY & VELVET COSMETICS
              </span>
            </div>

            <div className="relative z-10 space-y-2">
              <h3 className="text-2xl font-black text-white group-hover:text-amber-300 transition-colors">
                16hr Matte Velvet Lipsticks & Palettes
              </h3>
              <p className="text-xs text-slate-300">
                Transfer-proof liquid lipsticks, 12-shade eyeshadow palettes, and waterproof gel eyeliner pens.
              </p>
              <div className="pt-1">
                <Button size="sm" variant="outline" icon={<ArrowRight className="w-4 h-4" />}>
                  Discover Beauty Outlet
                </Button>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* SECTION 6: TOP RATED BEST SELLERS SECTION (Clean 4-Card Equal Grid Redesign) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-950 to-slate-950 border border-slate-800/80 shadow-2xl relative overflow-hidden space-y-8">
          
          {/* Ambient Lighting */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-pink-500/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 relative z-10">
            <SectionHeading
              badge="Top Rated"
              badgeIcon={<Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />}
              title="Best Sellers in Bangladesh"
              subtitle="Customer favorites backed by authentic reviews and fast cash-on-delivery"
            />

            {/* Social Proof & Rating Badge */}
            <div className="flex items-center gap-3 bg-slate-900/90 border border-purple-500/30 px-4 py-2 rounded-2xl shadow-lg shrink-0">
              <div className="flex items-center gap-1.5 text-pink-400">
                <Sparkles className="w-4 h-4 text-pink-400" />
                <span className="text-xs font-black text-white">Verified Customer Favorites</span>
              </div>
              <span className="text-[11px] font-bold text-emerald-400 border-l border-slate-800 pl-3">
                Cash on Delivery Nationwide 🚚
              </span>
            </div>
          </div>

          {/* Equal 4-Card Responsive Grid ("All cards remain same for best view") */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10"
          >
            {products.slice(0, 8).map((product) => (
              <ProductCard
                key={`bestseller-${product.id}`}
                product={product}
                onSelectProduct={onSelectProduct}
                onQuickAdd={(p) => addToCart(p, p.variants[0], 1)}
              />
            ))}
          </motion.div>
        </div>
      </section>

      {/* SECTION 7: TRUST & RELIABILITY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/80 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <motion.div
            whileHover={{ y: -4 }}
            className="flex flex-col items-center text-center space-y-3 p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60"
          >
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <MapPin className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-white">64 District Delivery</h4>
            <p className="text-xs text-slate-400">Express delivery coverage across every Division & District in Bangladesh.</p>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="flex flex-col items-center text-center space-y-3 p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60"
          >
            <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400">
              <Truck className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-white">Cash on Delivery</h4>
            <p className="text-xs text-slate-400">Pay cash directly to the delivery rider upon receiving your parcel.</p>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="flex flex-col items-center text-center space-y-3 p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-white">100% Authentic Products</h4>
            <p className="text-xs text-slate-400">Handcrafted sarees & genuine products sourced directly from trusted artisans.</p>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="flex flex-col items-center text-center space-y-3 p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <RefreshCw className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-white">7-Day Easy Returns</h4>
            <p className="text-xs text-slate-400">Hassle-free replacement policy if your parcel doesn't meet expectations.</p>
          </motion.div>
        </div>
      </section>

      {/* CLEARANCE SALE SECTION (COMPACT SINGLE ROW SLIDER WITH LEFT/RIGHT BUTTONS) */}
      {clearanceItems.length > 0 && (
        <section id="clearance-sale-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 relative overflow-hidden animated-border-hover">
            
            {/* Header with Left/Right Buttons */}
            <div className="flex items-center justify-between gap-4 relative z-10">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black text-rose-300 bg-rose-950/40 border border-rose-500/30 mb-2 shadow-md uppercase tracking-wider">
                  <Flame className="w-3 h-3 text-rose-400" /> FINAL BLOWOUT CLEARANCE
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  💥 Season End Deals (Up To 70% OFF)
                </h2>
              </div>

              {/* Left / Right Carousel Navigation Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevClearance}
                  className="w-8 h-8 rounded-xl bg-slate-950 hover:bg-rose-600 border border-slate-800 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-95"
                  title="Previous Clearance Items"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextClearance}
                  className="w-8 h-8 rounded-xl bg-slate-950 hover:bg-rose-600 border border-slate-800 hover:border-rose-500 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-95"
                  title="Next Clearance Items"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Compact Single Row Horizontal Carousel Container */}
            <div className="overflow-x-auto scrollbar-none pb-2 relative z-10">
              <motion.div
                animate={{ x: -clearanceIndex * 220 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="flex items-center gap-4 w-max"
              >
                {clearanceItems.map((item) => (
                  <div
                    key={item.id}
                    className="w-[200px] sm:w-[220px] bg-slate-950/90 rounded-2xl border border-slate-800 hover:border-rose-500/60 shadow-lg overflow-hidden flex flex-col shrink-0 cursor-pointer transition-all duration-300 hover:shadow-[0_10px_25px_rgba(244,63,94,0.15)] hover:-translate-y-1 group"
                  >
                    <div className="relative h-36 overflow-hidden bg-slate-900">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                        loading="lazy"
                      />
                      <div className="absolute top-2 right-2 bg-rose-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-md">
                        -{item.discountPercent}%
                      </div>
                    </div>

                    <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                      <h3 className="text-xs font-bold text-white line-clamp-1 group-hover:text-rose-300 transition-colors">
                        {item.name}
                      </h3>
                      
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-black text-white">{I18N.formatBDT(item.clearancePrice)}</span>
                        <span className="text-[10px] font-bold text-slate-500 line-through">{I18N.formatBDT(item.originalPrice)}</span>
                      </div>

                      <div className="pt-2 flex justify-between items-center text-[10px] font-bold border-t border-slate-800/80">
                        <span className="text-amber-400 flex items-center gap-1 text-[9px]">
                          <Flame className="w-2.5 h-2.5" /> {item.stockRemaining} left
                        </span>
                        <button className="bg-rose-950/80 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer">
                          + Bag
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>

          </div>
        </section>
      )}

      {/* SECTION 8: NEWSLETTER BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-14 rounded-3xl bg-gradient-to-r from-purple-950/80 via-slate-900 to-cyan-950/80 border border-purple-500/30 text-center space-y-6 shadow-2xl relative overflow-hidden">
          
          <div className="max-w-xl mx-auto space-y-3">
            <Badge variant="neon" icon={<Mail className="w-3.5 h-3.5 text-cyan-300" />}>
              Exclusive VIP Access
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Get 10% Off Your First Order
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Subscribe to PichiPie Store updates for exclusive Eid drops, combo deal alerts & special BD discounts.
            </p>
          </div>

          {newsletterSubmitted ? (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/40 rounded-2xl max-w-md mx-auto text-emerald-300 text-xs font-bold flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Thank you! You have been subscribed to PichiPie VIP offers.</span>
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                required
                type="email"
                placeholder="Enter your email address..."
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/40 rounded-2xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none transition-all"
              />
              <Button type="submit" size="md">
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </section>

      {/* Combo Package Detail & Customization Modal */}
      <ComboDetailModal
        combo={selectedCombo}
        onClose={() => setSelectedCombo(null)}
        onAddComboToCart={addComboToCart}
      />
    </div>
  );
};
