import { SlotMachine } from "@/components/SlotMachine";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <a href="#main-content" className="skip-link">
        تخطّي إلى المحتوى
      </a>

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-3 pb-16 pt-8 min-[360px]:px-5 sm:px-8 sm:pb-20 sm:pt-12"
      >
        <header className="mx-auto mb-8 w-full max-w-3xl text-center sm:mb-12">
          <p className="ui-kicker hero-fade-in mb-4">Pearl · Glass · Arcade</p>
          <h1 className="brand-title hero-fade-in text-[2.35rem] min-[360px]:text-5xl sm:text-6xl">
            ماكينة التحديات
          </h1>
          <p className="hero-fade-in-delay mx-auto mt-5 max-w-lg text-[0.95rem] leading-8 text-muted sm:text-base">
            لف البكرات لتركيب تحدي مشروع حقيقي: مجال + نوع نظام + مهارة تقنية —
            بدون رهان أو نقاط.
          </p>
        </header>

        <SlotMachine />
      </main>
    </div>
  );
}
