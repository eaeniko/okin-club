import { notFound } from "next/navigation";
import { AppCrew } from "./_components/app-crew";
import { LanguageLinks } from "./_components/language-links";
import { Logo } from "./_components/logo";
import { PauseMotion } from "./_components/pause-motion";
import { SocialLinks } from "./_components/social-links";
import { getDictionary, hasLocale } from "./dictionaries";

export default async function UnderConstructionPage({
  params,
}: Readonly<{ params: Promise<{ lang: string }> }>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const texts = await getDictionary(lang);

  return (
    <div className="flex min-h-svh flex-col px-[clamp(1.25rem,4vw,3rem)] py-[clamp(1rem,3vw,2.25rem)]">
      <header className="flex flex-wrap items-center justify-between gap-x-4">
        <Logo />
        <LanguageLinks current={lang} />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-[clamp(1.375rem,2.4vw,1.875rem)] py-8 text-center">
        <AppCrew label={texts.appListLabel} />
        <h1 className="max-w-232 font-brand text-display font-extrabold text-balance wrap-anywhere">
          {texts.mainSentence}
        </h1>
        <p className="text-lg text-balance text-muted-foreground">
          {texts.state}
        </p>
        <SocialLinks label={texts.socialLinksLabel} />
      </main>
      <footer className="flex justify-center">
        <PauseMotion label={texts.pauseMotionLabel} />
      </footer>
    </div>
  );
}
