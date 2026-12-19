"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  Star,
  Plus,
  Clock,
  SlidersHorizontal,
  Sparkles,
  Utensils,
  ArrowUpRight,
  X,
} from "lucide-react";
import { initialMenu } from "@/data/menuData";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import ProductModal from "@/components/ui/ProductModal";
import { apiFetch } from "@/lib/api";

const categories = ["All", "Pizza", "Burgers", "Sushi", "Pasta", "Salads", "Desserts"];

const labels = {
  uz: {
    eyebrow: "BUNYERA EXPRESS • SIGNATURE MENU",
    title: "Har bir luqmada",
    highlight: "mukammallik.",
    description: "Siz uchun saralangan eng mazali taomlar. Sifat, nafislik va unutilmas ta'm bir joyda.",
    search: "Sevimli taomingizni qidiring...",
    sortDefault: "Mashhurlar",
    sortLow: "Arzonidan",
    sortHigh: "Qimmatidan",
    add: "Savatga",
    empty: "Bu yerda hozircha taom topilmadi.",
    all: "Barchasi",
    collection: "Bizning kolleksiyamiz",
    results: "taom topildi",
    featured: "CHEF TANLOVI",
    view: "Batafsil ko'rish",
  },
  ru: {
    eyebrow: "BUNYERA EXPRESS • SIGNATURE MENU",
    title: "Совершенство",
    highlight: "в каждом кусочке.",
    description: "Коллекция изысканных блюд, созданная для тех, кто ценит качество и вкус.",
    search: "Найти любимое блюдо...",
    sortDefault: "Популярные",
    sortLow: "Сначала дешевле",
    sortHigh: "Сначала дороже",
    add: "В корзину",
    empty: "По вашему запросу ничего не найдено.",
    all: "Все",
    collection: "Наша коллекция",
    results: "блюд найдено",
    featured: "ВЫБОР ШЕФА",
    view: "Подробнее",
  },
  en: {
    eyebrow: "BUNYERA EXPRESS • SIGNATURE MENU",
    title: "Perfection in",
    highlight: "every bite.",
    description: "A curated collection of exceptional dishes, crafted for those who appreciate quality and taste.",
    search: "Search your favourite dish...",
    sortDefault: "Featured",
    sortLow: "Price: Low to High",
    sortHigh: "Price: High to Low",
    add: "Add to cart",
    empty: "No dishes found matching your filter.",
    all: "All",
    collection: "Our collection",
    results: "dishes found",
    featured: "CHEF'S CHOICE",
    view: "Discover",
  },
};

function MenuContent() {
  const searchParams = useSearchParams();
  const { addItem } = useCart();
  const { lang } = useLanguage();
  const text = labels[lang] || labels.en;

  const [products, setProducts] = useState(initialMenu);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const cat = searchParams.get("category");
    const q = searchParams.get("search");

    if (cat && categories.includes(cat)) setSelectedCategory(cat);
    if (q) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();

    if (selectedCategory !== "All") params.set("category", selectedCategory);
    if (search.trim()) params.set("search", search.trim());
    if (sortBy !== "featured") params.set("sort", sortBy);

    apiFetch(`/products?${params.toString()}`)
      .then((data) => {
        if (active && Array.isArray(data)) {
          setProducts(data);
        }
      })
      .catch(() => {
        if (active) setProducts(initialMenu);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, search, sortBy]);

  const filtered = useMemo(() => {
    return products
      .filter((item) => item.isAvailable !== false)
      .filter(
        (item) =>
          selectedCategory === "All" ||
          item.categoryName === selectedCategory ||
          item.category === selectedCategory
      )
      .filter((item) => {
        if (!search.trim()) return true;

        const q = search.toLowerCase();
        const name = typeof item.name === "string" ? item.name : "";
        const description =
          typeof item.description === "string" ? item.description : "";
        const category = item.categoryName || item.category || "";

        return (
          name.toLowerCase().includes(q) ||
          description.toLowerCase().includes(q) ||
          String(category).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        return (b.rating || 0) - (a.rating || 0);
      });
  }, [products, selectedCategory, search, sortBy]);

  return (
    <main className="min-h-screen overflow-hidden pb-20">
      <section className="relative border-b border-white/10">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-gold/10 blur-[130px]" />
          <div className="absolute -left-40 bottom-0 h-[350px] w-[350px] rounded-full bg-amber-700/10 blur-[120px]" />
          <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(11,11,13,0.98),rgba(11,11,13,0.76),rgba(11,11,13,0.96))]" />
        </div>

        <div className="container-luxury relative py-20 sm:py-28">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-10 bg-gold" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold sm:text-xs">
                {text.eyebrow}
              </p>
            </div>

            <h1 className="font-serif text-5xl leading-[1.08] text-ivory sm:text-6xl lg:text-7xl">
              {text.title}
              <br />
              <span className="bg-gradient-to-r from-gold-light via-gold to-[#9f7738] bg-clip-text text-transparent">
                {text.highlight}
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
              {text.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2 text-xs text-white/60">
                <Sparkles className="h-4 w-4 text-gold" />
                Premium ingredients
              </div>
              <span className="h-1 w-1 rounded-full bg-gold/50" />
              <div className="flex items-center gap-2 text-xs text-white/60">
                <Utensils className="h-4 w-4 text-gold" />
                Freshly prepared
              </div>
            </div>
          </motion.div>

          <div className="mt-14 grid grid-cols-3 border-t border-white/10 pt-7 sm:mt-20 sm:max-w-xl">
            <div>
              <p className="font-serif text-2xl text-gold sm:text-3xl">01</p>
              <p className="mt-2 text-[9px] uppercase tracking-[0.18em] text-white/40 sm:text-[10px]">
                Premium quality
              </p>
            </div>
            <div className="border-l border-white/10 pl-5 sm:pl-8">
              <p className="font-serif text-2xl text-gold sm:text-3xl">02</p>
              <p className="mt-2 text-[9px] uppercase tracking-[0.18em] text-white/40 sm:text-[10px]">
                Fresh ingredients
              </p>
            </div>
            <div className="border-l border-white/10 pl-5 sm:pl-8">
              <p className="font-serif text-2xl text-gold sm:text-3xl">03</p>
              <p className="mt-2 text-[9px] uppercase tracking-[0.18em] text-white/40 sm:text-[10px]">
                Fast delivery
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-luxury pt-12 sm:pt-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
              {text.collection}
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ivory sm:text-4xl">
              Explore the menu
            </h2>
          </div>

          <p className="text-xs text-white/40">
            <span className="text-gold">{filtered.length}</span> {text.results}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;

                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full border px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.13em] transition-all duration-300 ${
                      active
                        ? "border-gold bg-gold text-midnight shadow-gold-glow"
                        : "border-white/10 bg-white/[0.025] text-white/55 hover:border-gold/50 hover:text-gold"
                    }`}
                  >
                    {cat === "All" ? text.all : cat}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-midnight/70 px-4 py-3.5 transition-colors focus-within:border-gold/60">
                <Search className="h-4 w-4 shrink-0 text-gold" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={text.search}
                  className="w-full bg-transparent text-sm text-ivory outline-none placeholder:text-white/30"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="text-white/40 transition-colors hover:text-gold"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-midnight/70 px-4 py-3">
                <SlidersHorizontal className="h-4 w-4 text-gold" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-transparent text-xs font-medium text-ivory outline-none sm:min-w-[170px]"
                >
                  <option value="featured" className="bg-midnight">
                    {text.sortDefault}
                  </option>
                  <option value="price-asc" className="bg-midnight">
                    {text.sortLow}
                  </option>
                  <option value="price-desc" className="bg-midnight">
                    {text.sortHigh}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/20 bg-gold/5">
              <Search className="h-6 w-6 text-gold" />
            </div>
            <h3 className="mt-6 font-serif text-2xl text-ivory">
              {text.empty}
            </h3>
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
              }}
              className="mt-5 text-xs uppercase tracking-[0.18em] text-gold hover:text-gold-light"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, idx) => (
              <motion.article
                key={item._id}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.045, 0.3) }}
                onClick={() => setSelectedProduct(item)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-white/[0.09] bg-[#141416] transition-all duration-500 hover:-translate-y-1 hover:border-gold/40 hover:shadow-[0_25px_70px_rgba(0,0,0,0.35)]"
              >
                <div className="relative h-60 overflow-hidden sm:h-64">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#111113] via-transparent to-black/20" />

                  <div className="absolute left-4 top-4 rounded-full border border-gold/30 bg-black/60 px-3 py-1.5 backdrop-blur-md">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-gold">
                      {item.categoryName || item.category}
                    </span>
                  </div>

                  <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 backdrop-blur-md">
                    <Star className="h-3 w-3 fill-gold text-gold" />
                    <span className="text-xs font-medium text-white">
                      {item.rating || "5.0"}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-white/70">
                    <Clock className="h-3.5 w-3.5 text-gold" />
                    {item.prepTime}
                  </div>

                  <div className="absolute bottom-4 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-xl text-ivory transition-colors group-hover:text-gold">
                      {item.name}
                    </h3>
                    <span className="shrink-0 font-serif text-xl text-gold">
                      {Number(item.price).toLocaleString('uz-UZ')} so'm
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 min-h-[42px] text-xs leading-6 text-white/45">
                    {item.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProduct(item);
                      }}
                      className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50 transition-colors hover:text-gold"
                    >
                      {text.view}
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addItem(item);
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-midnight transition-all duration-300 hover:bg-gold-light hover:shadow-gold-glow"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {text.add}
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </main>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="container-luxury flex min-h-[60vh] items-center justify-center text-sm text-gold">
          Loading menu...
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}
