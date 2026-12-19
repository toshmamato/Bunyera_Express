"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, Sparkles, Clock, Wallet, QrCode,
  Users, Star, ShieldCheck, Copy, Check, Flame
} from "lucide-react";

export default function HeroSection() {
  const [copiedCode, setCopiedCode] = useState("");

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 2000);
  };

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-midnight py-20 lg:py-28">
      {/* Background luxury food photo + dark gold overlay */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1800&q=80"
          alt="Bunyera Express Signature Steak"
          className="h-full w-full object-cover opacity-25 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight via-midnight/95 to-midnight/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-transparent to-midnight/85" />
      </div>

      <div className="container-luxury relative grid items-center gap-12 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-7">
          <div className="inline-flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs uppercase tracking-editorial text-gold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Bunyera Express v4.0 • Toshkent Premium Gastronomiya</span>
          </div>

          <h1 className="font-serif text-4xl leading-tight text-ivory sm:text-5xl lg:text-6xl">
            Haqiqiy ta’m va <span className="text-gold">soniyalik</span> yetkazib berish.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Oshpazlarimizning mualliflik taomlari, jonli GPS kuryer kuzatuvi, 5% keshbek hamyoni,
            do‘stlar bilan guruhli buyurtma va fiskal QR chek — barchasi bitta platformada.
          </p>

          {/* Tezkor promokod nusxalash paneli */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {["BUNYERA10", "BUNYERA20"].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleCopy(code)}
                className="inline-flex items-center gap-2 border border-gold/35 bg-surface/90 px-3.5 py-2 text-xs text-ivory hover:border-gold transition-colors"
              >
                <Flame className="h-3.5 w-3.5 text-gold" />
                <span className="font-mono font-semibold text-gold">{code}</span>
                <span className="text-muted">({code === "BUNYERA10" ? "-10%" : "-20%"})</span>
                {copiedCode === code ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-muted" />
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <Link href="/menu" className="btn-gold">
              <span>Menyuni ko‘rish</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/group/GRP-2026" className="btn-outline-gold">
              <Users className="h-4 w-4" />
              <span>Guruhli buyurtma</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-7 sm:grid-cols-4">
            <div>
              <p className="font-serif text-2xl text-gold sm:text-3xl">30 daq</p>
              <p className="mt-1 text-xs text-muted">O‘rtacha yetkazish</p>
            </div>
            <div>
              <p className="font-serif text-2xl text-gold sm:text-3xl">5%</p>
              <p className="mt-1 text-xs text-muted">Jonli keshbek hamyon</p>
            </div>
            <div>
              <p className="font-serif text-2xl text-gold sm:text-3xl flex items-center gap-1">
                4.9 <Star className="h-4 w-4 fill-gold text-gold" />
              </p>
              <p className="mt-1 text-xs text-muted">12,400+ mijoz bahosi</p>
            </div>
            <div>
              <p className="font-serif text-2xl text-gold sm:text-3xl">24/7</p>
              <p className="mt-1 text-xs text-muted">Jonli KDS & Kuryer</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="border border-gold/35 bg-surface/95 backdrop-blur-md p-6 shadow-2xl space-y-5">
            <div className="relative h-44 overflow-hidden border border-white/10">
              <img
                src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80"
                alt="Chef Signature Grill"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/30 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <span className="bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase text-midnight">
                  Chef's Choice
                </span>
                <span className="inline-flex items-center gap-1.5 bg-midnight/90 px-2.5 py-1 text-[11px] text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  Oshxona faol
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3 border border-white/10 bg-midnight p-3.5">
                <Clock className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-ivory font-semibold">Rejalashtirilgan va Domofon</p>
                  <p className="text-muted mt-0.5">Aniq vaqtga buyurtma + podyezd, qavat va domofon kodi.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border border-white/10 bg-midnight p-3.5">
                <Wallet className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-ivory font-semibold">Keshbekdan To‘lash + BUNYERA10/20</p>
                  <p className="text-muted mt-0.5">Yig‘ilgan keshbekni keyingi buyurtmada bir bosishda yechib oling.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border border-white/10 bg-midnight p-3.5">
                <QrCode className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-ivory font-semibold">Fiskal QR Chek & Telegram Live</p>
                  <p className="text-muted mt-0.5">Har bir buyurtmaga QR chek va Telegramda status boshqaruvi.</p>
                </div>
              </div>
            </div>

            <Link href="/profile" className="btn-outline-gold w-full text-xs">
              <ShieldCheck className="h-4 w-4" /> Shaxsiy kabinet va Hamyonni ochish
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}