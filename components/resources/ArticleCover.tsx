import Image from "next/image";
import MaterialPlaceholder from "@/components/products/MaterialPlaceholder";
import ProjectPlaceholder from "@/components/projects/ProjectPlaceholder";
import type { Article } from "@/lib/articles";

/** Article image, or the matching CSS placeholder until a real photo is added. */
export default function ArticleCover({
  article,
  sizes,
  priority = false,
}: {
  article: Article;
  sizes: string;
  priority?: boolean;
}) {
  if (article.image) {
    return (
      <Image
        src={article.image.src}
        alt={article.image.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    );
  }
  return article.cover.type === "material" ? (
    <MaterialPlaceholder kind={article.cover.kind} />
  ) : (
    <ProjectPlaceholder kind={article.cover.kind} />
  );
}
