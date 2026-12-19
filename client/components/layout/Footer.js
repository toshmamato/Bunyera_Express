import Link from "next/link";
import {
  Phone,
  MapPin,
  Clock,
  Send,
  Sparkles,
  ArrowUpRight,
  Instagram,
  ShoppingBag,
} from "lucide-react";

const paymentMethods = ["Click", "Payme", "Uzum Bank", "Naqd"];

const customerLinks = [
  { href: "/menu", label: "Restoran menyusi" },
  { href: "/checkout", label: "Savat va to‘lov" },
  { href: "/profile", label: "Hamyon va QR cheklar" },
  { href: "/group/GRP-2026", label: "Guruhli buyurtma" },
  { href: "/track/BE-4436", label: "Buyurtmani kuzatish" },
];

const serviceLinks = [
  { href: "/courier", label: "Kuryer paneli" },
  { href: "/admin", label: "Oshxona boshqaruvi" },
  { href: "/dashboard", label: "Dashboard" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-gold/15 bg-[#090909]">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[700px] -translate-x-1/2 rounded-full bg-gold/[0.045] blur-[120px]" />

      <div className="relative border-b border-white/[0.07]">
        <div className="container-luxury flex flex-col gap-7 py-10 md:flex-row md:items-center md:justify-between md:py-14">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
              <Sparkles size={14} />
              Bunyera Loyalty Club
            </div>

            <h3 className="font-serif text-2xl leading-snug text-ivory sm:text-3xl lg:text-4xl">
              Har bir buyurtmada
              <span className="text-gold"> ko‘proq zavq.</span>
            </h3>

            <p className="mt-3 max-w-lg text-sm leading-7 text-muted">
              5% keshbek, maxsus takliflar va BUNYERA mijozlari uchun
              alohida imtiyozlar.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/profile"
              className="btn-gold rounded-sm px-6 py-3.5"
            >
              <ShoppingBag size={15} />
              Hamyonim
            </Link>

            <Link
              href="/menu"
              className="btn-outline-gold rounded-sm px-6 py-3.5"
            >
              Menyuni ko‘rish
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      <div className="container-luxury relative grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:py-20">
        <div>
          <Link href="/" className="inline-flex flex-col">
            <span className="font-serif text-2xl tracking-[0.08em] text-ivory">
              BUNYERA <span className="text-gold">EXPRESS</span>
            </span>
            <span className="mt-1 text-[9px] uppercase tracking-[0.3em] text-gold/60">
              Beyond Fast · Beyond Taste
            </span>
          </Link>

          <p className="mt-6 max-w-xs text-sm leading-7 text-muted">
            Toshkent bo‘ylab premium taomlar va o‘ziga xos yetkazib berish
            tajribasi. Har bir buyurtmada sifat, did va e’tibor.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {paymentMethods.map((method) => (
              <span
                key={method}
                className="rounded-sm border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] font-medium tracking-wide text-ivory/70 transition-colors hover:border-gold/40 hover:text-gold"
              >
                {method}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-6 text-[10px] font-bold uppercase tracking-[0.25em] text-gold">
            Mijozlar uchun
          </h4>

          <div className="flex flex-col gap-4">
            {customerLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between text-sm text-muted transition-colors hover:text-gold"
              >
                {item.label}
                <ArrowUpRight
                  size={13}
                  className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                />
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-6 text-[10px] font-bold uppercase tracking-[0.25em] text-gold">
            Xizmat va boshqaruv
          </h4>

          <div className="flex flex-col gap-4">
            {serviceLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between text-sm text-muted transition-colors hover:text-gold"
              >
                {item.label}
                <ArrowUpRight
                  size={13}
                  className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                />
              </Link>
            ))}
          </div>

          <div className="mt-8 rounded-sm border border-gold/15 bg-gold/[0.04] p-4">
            <p className="text-[9px] uppercase tracking-[0.2em] text-muted">
              Maxsus takliflar
            </p>
            <p className="mt-2 font-serif text-lg text-gold">
              BUNYERA10
            </p>
            <p className="font-serif text-lg text-gold">
              BUNYERA20
            </p>
          </div>
        </div>

        <div>
          <h4 className="mb-6 text-[10px] font-bold uppercase tracking-[0.25em] text-gold">
            Aloqa va filiallar
          </h4>

          <div className="flex flex-col gap-5 text-sm text-muted">
            <div className="flex items-start gap-3">
              <MapPin size={17} className="mt-0.5 shrink-0 text-gold" />
              <span className="leading-6">
                Chilonzor 9-kvartal
                <br />
                Tashkent City
                <br />
                Mirobod
              </span>
            </div>

            <a
              href="tel:+998712004436"
              className="flex items-center gap-3 transition-colors hover:text-gold"
            >
              <Phone size={17} className="shrink-0 text-gold" />
              +998 (71) 200-44-36
            </a>

            <div className="flex items-start gap-3">
              <Clock size={17} className="mt-0.5 shrink-0 text-gold" />
              <span>Har kuni: 09:00 – 02:00</span>
            </div>

            <div className="flex items-center gap-3 text-gold">
              <Send size={17} />
              <span>Telegram Live Bot ulangan</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.07]">
        <div className="container-luxury flex flex-col gap-4 py-6 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 BUNYERA EXPRESS. Barcha huquqlar himoyalangan.
          </p>

          <p className="tracking-wide">
            Crafted with elegance · Full-Stack Delivery Platform
          </p>
        </div>
      </div>
    </footer>
  );
}
