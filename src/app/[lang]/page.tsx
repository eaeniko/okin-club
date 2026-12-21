import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "./dictionaries";

export default async function UnderConstructionPage({
  params,
}: Readonly<PageProps<"/[lang]">>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const texts = await getDictionary(lang);

  return (
    <main>
      <h1>{texts.mainSentence}</h1>
      <p>{texts.state}</p>
    </main>
  );
}
