import Link from "next/link";
import Image from "next/image";
import { PawIcon } from "@/components/public/PawIcon";
import type { TranslatedContent } from "@/lib/content";
import type { Translator } from "@/lib/i18n/dictionaries";

export function ArticleCard({
  article,
  locale,
  t,
}: {
  article: TranslatedContent;
  locale: string;
  t: Translator;
}) {
  const date = article.item.publishedAt ?? article.item.updatedAt;
  return (
    <Link
      href={`/${locale}/articles/${article.translation.slug}`}
      className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-lg"
    >
      <div className="h-40 overflow-hidden bg-gradient-to-br from-stone-100 to-brand-50">
        {article.item.featuredImage ? (
          <Image
            src={article.item.featuredImage}
            alt={article.translation.title}
            width={400}
            height={240}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-brand-200">
            <PawIcon className="h-14 w-14" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
          {date instanceof Date
            ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date)
            : null}
        </p>
        <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink group-hover:text-brand-700">
          {article.translation.title}
        </h3>
        {article.translation.excerpt && (
          <p className="line-clamp-2-fix mt-2 text-sm leading-relaxed text-stone-600">
            {article.translation.excerpt}
          </p>
        )}
        <span className="mt-auto pt-3 text-sm font-semibold text-brand-700">
          {t("articles.readMore")} →
        </span>
      </div>
    </Link>
  );
}
