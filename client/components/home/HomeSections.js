"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus, Flame, Navigation, Sparkles, ArrowRight,
  Clock, MapPin, Star, CheckCircle2, Gift, Users,
  Search, ChevronDown, ChefHat, ShieldCheck, Truck
} from "lucide-react";
import { useCart } from "@/context/CartContext";

const DISHES = [
  {
    _id: "sig-steak",
    name: "Truffle Ribeye Steak",
    category: "Steak & Grill",
    desc: "Qovurilgan marmar mol go‘shti, truffel yog‘i, rozmarin va grill sabzavotlar.",
    price: 145000,
    tag: "Chef's Hit",
    time: "18 daq",
    image: "https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=900&q=80",
  },
  {
    _id: "sig-burger",
    name: "Bunyera Burger Combo",
    category: "Burger & Fast",
    desc: "Ikki qavatli shirali kotlet, cheddar pishloq, kartoshka fri va maxsus sous.",
    price: 65000,
    tag: "Bestseller",
    time: "12 daq",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
  },
  {
    _id: "sig-plov",
    name: "Saffron Lamb Plov",
    category: "Milliy & Plov",
    desc: "Za’faronli devzira guruch, yumshoq qo‘zi go‘shti, qazi va ziravorlar uyg‘unligi.",
    price: 58000,
    tag: "Royal",
    time: "15 daq",
    image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=900&q=80",
  },
  {
    _id: "sig-salmon",
    name: "Grilled Salmon & Asparagus",
    category: "Steak & Grill",
    desc: "Norvegiya lososi, limonli sariyog‘ sousi va yangi sparja novdalari.",
    price: 132000,
    tag: "Healthy",
    time: "16 daq",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80",
  },
  {
    _id: "sig-pizza",
    name: "Four Cheese Truffle Pizza",
    category: "Burger & Fast",
    desc: "Motsarella, parmezan, gorgonzola, cheddar va qora truffel kremi.",
    price: 89000,
    tag: "Hot",
    time: "14 daq",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80",
  },
  {
    _id: "sig-baklava",
    name: "Pistachio Royal Baklava",
    category: "Shirinlik",
    desc: "Xurmo asali va Antep pistasi bilan tayyorlangan issiq sharqona shirinlik.",
    price: 34000,
    tag: "Dessert",
    time: "8 daq",
    image: "https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=900&q=80",
  },
];

const CATEGORIES = ["Barchasi", "Steak & Grill", "Burger & Fast", "Milliy & Plov", "Shirinlik"];

const SPECIAL_SETS = [
  {
    _id: "set-family",
    title: "Royal Family Feast (4 kishilik)",
    subtitle: "2x Burger Combo + Truffle Pizza + 4x Uy Ayroni + Baklava",
    price: 215000,
    oldPrice: 265000,
    badge: "-20% • BUNYERA20",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80",
  },
  {
    _id: "set-steak-night",
    title: "Steak & Wine Evening Set",
    subtitle: "2x Truffle Ribeye Steak + Grill Sabzavotlar + Maxsus Souslar",
    price: 259000,
    oldPrice: 310000,
    badge: "VIP Kechki Set",
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=80",
  },
];

const BRANCHES = [
  {
    name: "Chilonzor Flagship Kitchen",
    address: "Chilonzor tumani, 9-kvartal, Bunyodkor shoh ko‘chasi",
    hours: "09:00 – 02:00",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Tashkent City Lounge",
    address: "Shayxontohur tumani, Tashkent City Boulevard",
    hours: "10:00 – 03:00",
    image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Mirabad Terrace",
    address: "Mirobod tumani, Taras Shevchenko ko‘chasi, 24",
    hours: "09:00 – 01:00",
    image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80",
  },
];

const REVIEWS = [
  {
    author: "Sardor Alimov",
    role: "Doimiy mijoz • Chilonzor",
    text: "Steak va Burger 24 daqiqada issiq holda yetib keldi. Kuryer harakatini xaritada ko‘rib turish juda qulay ekan!",
  },
  {
    author: "Madina Karimova",
    role: "Bunyera Club a’zosi",
    text: "Har bir buyurtmadan 5% keshbek yig‘ilib, keyingi safar chegirma qilib ishlatish zo‘r ishlaydi. QR chek ham bir zumda chiqadi.",
  },
  {
    author: "Javohir Tursunov",
    role: "IT Kompaniya jamoasi",
    text: "Ofisda tushlikka Group Order havolasini tashladik, hamma o‘z taomini bitta savatga qo‘shdi — juda tez va tartibli.",
  },
];

const FAQS = [
  {
    q: "5% keshbek qanday hisoblanadi va qayerda ishlatiladi?",
    a: "Har bir buyurtma summasining 5% qismi telefon raqamingizga biriktirilgan Keshbek hamyoniga tushadi. /checkout sahifasida 'Keshbekdan yechish' tugmasi orqali keyingi buyurtmada to‘lovga ishlatishingiz mumkin.",
  },
  {
    q: "Group Order (Guruhli buyurtma) qanday ishlaydi?",
    a: "/group/GRP-2026 sahifasiga kiring va havolani do‘stlaringizga yuboring. Har kim o‘z ismini yozib taom qo‘shadi, umumiy savat esa bitta buyurtmaga birlashtiriladi.",
  },
  {
    q: "Yetkazib berish vaqti va domofon izohini ko‘rsatsa bo‘ladimi?",
    a: "Ha! /checkout sahifasida 'Tezkor (30–40 daq)', 'Bugun 21:30 ga' yoki 'Ertaga tushlik 13:00' ni tanlashingiz, podyezd/qavat/domofon va tezkor izoh teglarini qo‘shishingiz mumkin.",
  },
  {
    q: "Fiskal QR chekni qayerdan ko‘rish mumkin?",
    a: "/profile sahifasidagi buyurtmalar tarixida har bir buyurtma yonida 'QR Chek' tugmasi mavjud — bosganingizda buyurtma raqami va summasi bilan QR kod ochiladi.",
  },
];

export default function HomeSections() {
  const { addToCart, showToast } = useCart();
  const [selectedCat, setSelectedCat] = useState("Barchasi");
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const filteredDishes = DISHES.filter((d) => {
    const matchCat = selectedCat === "Barchasi" || d.category === selectedCat;
    const matchQ =
      !searchQuery.trim() ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-24 py-20">
      {/* 1. Interaktiv Filtrli Signature Menyu */}
      <section className="container-luxury space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-editorial text-gold">
              Saralangan menyu
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ivory sm:text-4xl">
              Oshpazlarimizning eng mashhur taomlari
            </h2>
          </div>
          <Link href="/menu" className="btn-outline-gold px-5 py-2.5 text-xs">
            <span>To‘liq menyuni ochish</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Kategoriya filtrlari va Qidiruv */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`border px-4 py-2 text-xs transition-colors ${
                  selectedCat === cat
                    ? "border-gold bg-gold text-midnight font-semibold"
                    : "border-white/15 bg-surface text-muted hover:border-gold hover:text-ivory"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Taom qidirish..."
              className="w-full border border-white/15 bg-surface pl-10 pr-3.5 py-2 text-xs text-ivory outline-none focus:border-gold"
            />
          </div>
        </div>

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredDishes.map((dish) => (
            <div
              key={dish._id}
              className="group flex flex-col justify-between overflow-hidden border border-white/10 bg-surface transition-all hover:border-gold/60"
            >
              <div>
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/30" />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 border border-gold/40 bg-midnight/90 px-2.5 py-1 text-[10px] uppercase tracking-editorial text-gold">
                    <Flame className="h-3 w-3" /> {dish.tag}
                  </span>
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 bg-midnight/90 px-2.5 py-1 text-[11px] text-ivory">
                    <Clock className="h-3 w-3 text-gold" /> {dish.time}
                  </span>
                </div>

                <div className="p-6 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-xl text-ivory">{dish.name}</h3>
                    <span className="font-serif text-lg text-gold shrink-0">
                      {dish.price.toLocaleString()} so‘m
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted">{dish.desc}</p>
                </div>
              </div>

              <div className="px-6 pb-6">
                <button
                  type="button"
                  onClick={() => {
                    addToCart({ ...dish, quantity: 1 });
                    showToast(`${dish.name} savatga qo‘shildi`);
                  }}
                  className="btn-gold w-full text-xs"
                >
                  <Plus className="h-4 w-4" />
                  <span>Savatga qo‘shish</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Maxsus Kechki va Oilaviy Setlar */}
      <section className="container-luxury space-y-8">
        <div className="border-b border-white/10 pb-6">
          <p className="text-xs font-semibold uppercase tracking-editorial text-gold">
            Maxsus takliflar
          </p>
          <h2 className="mt-2 font-serif text-3xl text-ivory sm:text-4xl">
            Oilaviy va Kechki Premium Setlar
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {SPECIAL_SETS.map((set) => (
            <div
              key={set._id}
              className="group relative overflow-hidden border border-gold/35 bg-surface"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={set.image}
                  alt={set.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/50 to-transparent" />
                <span className="absolute top-4 left-4 bg-gold px-3 py-1 text-xs font-bold uppercase text-midnight">
                  {set.badge}
                </span>
              </div>

              <div className="p-7 flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-2 max-w-md">
                  <h3 className="font-serif text-2xl text-ivory">{set.title}</h3>
                  <p className="text-xs text-muted leading-relaxed">{set.subtitle}</p>
                  <div className="flex items-center gap-3 pt-1">
                    <span className="font-serif text-2xl text-gold">{set.price.toLocaleString()} so‘m</span>
                    <span className="text-xs text-muted line-through">{set.oldPrice.toLocaleString()} so‘m</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart({ _id: set._id, name: set.title, price: set.price, quantity: 1 });
                    showToast(`${set.title} savatga qo‘shildi`);
                  }}
                  className="btn-gold text-xs"
                >
                  <Gift className="h-4 w-4" /> Setni tanlash
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Oshpazlik Standartlari & Sifat Kafolati */}
      <section className="container-luxury">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="border border-white/10 bg-surface p-7 space-y-3">
            <ChefHat className="h-7 w-7 text-gold" />
            <h3 className="font-serif text-xl text-ivory">Halol va Yangi Masalliqlar</h3>
            <p className="text-xs text-muted leading-relaxed">
              Har kuni ertalab yangi keltirilgan go‘sht, ko‘kat va ziravorlar bilan, 15 daqiqalik KDS nazorati ostida tayyorlanadi.
            </p>
          </div>

          <div className="border border-white/10 bg-surface p-7 space-y-3">
            <Truck className="h-7 w-7 text-gold" />
            <h3 className="font-serif text-xl text-ivory">Termal Kuryer Sumkalari</h3>
            <p className="text-xs text-muted leading-relaxed">
              Steak, palov va burgerlar maxsus izolyatsiyalangan termal sumkalarda issiq holda, jonli GPS kuzatuv bilan yetkaziladi.
            </p>
          </div>

          <div className="border border-white/10 bg-surface p-7 space-y-3">
            <ShieldCheck className="h-7 w-7 text-gold" />
            <h3 className="font-serif text-xl text-ivory">Shaffof To‘lov & QR Chek</h3>
            <p className="text-xs text-muted leading-relaxed">
              Click, Payme, Uzum Bank yoki naqd to‘lov — har bir buyurtmaga fiskal QR chek va 5% keshbek avtomatik biriktiriladi.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Qanday ishlaydi (4 bosqich) */}
      <section className="border-y border-white/10 bg-surface/60 py-16">
        <div className="container-luxury space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs font-semibold uppercase tracking-editorial text-gold">
              Tezkor jarayon
            </p>
            <h2 className="font-serif text-3xl text-ivory sm:text-4xl">
              Buyurtmadan eshigingizgacha 4 qadam
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", title: "Taom yoki Set tanlang", desc: "Yakka o‘zingiz yoki Group Order orqali do‘stlar bilan savat yig‘ing." },
              { step: "02", title: "Promokod & Keshbek", desc: "BUNYERA10/20 yoki hamyondagi 5% keshbekni chegirma sifatida qo‘llang." },
              { step: "03", title: "15-daq KDS Oshxona", desc: "Oshpazlarimiz taomni tayyorlaydi va kuryer skuteri darhol yo‘lga chiqadi." },
              { step: "04", title: "Jonli Xarita & QR Chek", desc: "Kuryer harakatini kuzating, yetib kelganda fiskal QR chek oling." },
            ].map((item) => (
              <div key={item.step} className="border border-white/10 bg-midnight p-6 space-y-3">
                <span className="font-serif text-3xl text-gold">{item.step}</span>
                <h3 className="font-serif text-lg text-ivory">{item.title}</h3>
                <p className="text-xs leading-relaxed text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Toshkent filiallari va Interyer galereyasi */}
      <section className="container-luxury space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-editorial text-gold">
              Toshkent bo‘ylab tarmoq
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ivory sm:text-4xl">
              Filiallarimiz va Oshxona markazlari
            </h2>
          </div>
          <Link href="/courier" className="btn-outline-gold px-4 py-2 text-xs">
            <Navigation className="h-3.5 w-3.5" /> Kuryer radarini ko‘rish
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {BRANCHES.map((b) => (
            <div key={b.name} className="overflow-hidden border border-white/10 bg-surface">
              <div className="h-48 overflow-hidden">
                <img src={b.image} alt={b.name} className="h-full w-full object-cover" />
              </div>
              <div className="p-6 space-y-2">
                <h3 className="font-serif text-xl text-ivory">{b.name}</h3>
                <p className="text-xs text-muted flex items-start gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gold shrink-0 mt-0.5" />
                  <span>{b.address}</span>
                </p>
                <p className="text-xs text-gold pt-1">Ish vaqti: {b.hours}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Mijozlar fikrlari */}
      <section className="container-luxury space-y-8">
        <div className="border-b border-white/10 pb-6">
          <p className="text-xs font-semibold uppercase tracking-editorial text-gold">
            Haqiqiy baholar
          </p>
          <h2 className="mt-2 font-serif text-3xl text-ivory sm:text-4xl">
            Mijozlarimiz nima deydi?
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {REVIEWS.map((rev) => (
            <div key={rev.author} className="border border-white/10 bg-surface p-6 space-y-4">
              <div className="flex items-center gap-1 text-gold">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-gold text-gold" />
                ))}
              </div>
              <p className="text-xs leading-relaxed text-ivory/90 italic">“{rev.text}”</p>
              <div className="border-t border-white/10 pt-3">
                <p className="text-xs font-semibold text-gold">{rev.author}</p>
                <p className="text-[11px] text-muted">{rev.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. FAQ & Group Order CTA */}
      <section className="container-luxury space-y-12">
        <div className="space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl text-ivory">Tez-tez so‘raladigan savollar</h2>
          <div className="divide-y divide-white/10 border border-white/10 bg-surface">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="p-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-ivory"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-gold transition-transform ${openFaq === idx ? "rotate-180" : ""}`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="mt-3 text-xs leading-relaxed text-muted">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="border border-gold/40 bg-gradient-to-r from-gold/15 via-surface to-midnight p-8 sm:p-10 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs uppercase tracking-editorial text-gold flex items-center gap-2">
              <Users className="h-4 w-4" /> Jamoaviy tushlik yoki ziyofatmi?
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl text-ivory">
              Do‘stlaringizni bitta Group Order xonasiga taklif qiling
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Bitta havolani yuboring — har kim o‘z taomini qo‘shadi, yetkazib berish esa bitta kuryerda keladi.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/group/GRP-2026" className="btn-gold text-xs">
              <CheckCircle2 className="h-4 w-4" /> Guruh xonasini ochish
            </Link>
            <Link href="/admin" className="btn-outline-gold text-xs">
              Oshxona KDS Monitori
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}