import ImageSlot from "@/components/ui/ImageSlot";
import type { Article } from "@/lib/articles";

/** Article cover photo, filling its positioned parent. */
export default function ArticleCover({
  article,
  sizes,
  priority = false,
}: {
  article: Article;
  sizes: string;
  priority?: boolean;
}) {
  return <ImageSlot name={article.image} layout="fill" sizes={sizes} preload={priority} />;
}
