import type { Metadata } from "next";
import { Suspense } from "react";
import Logo from "@/app/components/Logo";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log In" };

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-forest px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-6 shadow-xl sm:p-8">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-6 text-center font-serif text-xl font-semibold">Admin Panel</h1>
        <p className="mx-auto mt-1 text-center text-sm text-muted">Log in to manage your shop.</p>
        <div className="mt-6">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
