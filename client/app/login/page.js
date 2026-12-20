"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_URL } from "../../lib/api";
import { useLanguage } from "@/context/LanguageContext";

const texts = {
  uz: {
    title: "Xush kelibsiz",
    desc: "Hisobingizga telefon yoki email orqali kiring.",
    identity: "Telefon yoki email",
    password: "Parol",
    placeholder: "Parolingiz",
    login: "Kirish",
    loading: "Kirilmoqda...",
    noAccount: "Hisobingiz yo‘qmi?",
    register: "Ro‘yxatdan o‘ting",
    error: "Kirish amalga oshmadi",
  },
  ru: {
    title: "Добро пожаловать",
    desc: "Войдите в аккаунт по телефону или электронной почте.",
    identity: "Телефон или email",
    password: "Пароль",
    placeholder: "Введите пароль",
    login: "Войти",
    loading: "Выполняется вход...",
    noAccount: "Нет аккаунта?",
    register: "Зарегистрироваться",
    error: "Не удалось войти",
  },
  en: {
    title: "Welcome",
    desc: "Sign in using your phone number or email.",
    identity: "Phone or email",
    password: "Password",
    placeholder: "Enter your password",
    login: "Sign In",
    loading: "Signing in...",
    noAccount: "Don't have an account?",
    register: "Create an account",
    error: "Login failed",
  },
};

export default function LoginPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const t = texts[lang] || texts.uz;

  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identity, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || t.error);

      localStorage.setItem("bunyera_token", data.token);
      localStorage.setItem("bunyera_user", JSON.stringify(data.user));
      router.push("/profile");
    } catch (err) {
      setError(err.message || t.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080d16] text-white flex items-center justify-center px-5 py-12">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111a27] p-8 shadow-2xl">
        <p className="text-amber-400 text-xs tracking-[.35em] mb-3">
          BUNYERA EXPRESS
        </p>

        <h1 className="text-3xl font-bold mb-2">{t.title}</h1>
        <p className="text-white/50 mb-8">{t.desc}</p>

        <label className="block text-sm mb-2">{t.identity}</label>
        <input
          required
          value={identity}
          onChange={(e) => setIdentity(e.target.value)}
          className="w-full rounded-xl bg-black/30 border border-white/10 p-4 mb-5 outline-none focus:border-amber-400"
          placeholder="+998 90 123 45 67"
        />

        <label className="block text-sm mb-2">{t.password}</label>
        <input
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl bg-black/30 border border-white/10 p-4 mb-5 outline-none focus:border-amber-400"
          placeholder={t.placeholder}
        />

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <button
          disabled={busy}
          className="w-full rounded-xl bg-amber-500 text-black font-bold p-4 disabled:opacity-50"
        >
          {busy ? t.loading : t.login}
        </button>

        <p className="text-center text-white/60 mt-6 text-sm">
          {t.noAccount}{" "}
          <Link className="text-amber-400" href="/register">
            {t.register}
          </Link>
        </p>
      </form>
    </main>
  );
}