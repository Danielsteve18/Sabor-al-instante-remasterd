import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerPostPublico } from "@/lib/blog/posts";

type Props = { params: Promise<{ slug: string }> };

export default async function PostPage({ params }: Props) {
  const post = await obtenerPostPublico((await params).slug);
  if (!post) notFound(); // Borradores y slugs inexistentes dan 404.

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-4 px-4 py-10">
      <Link href="/blog" className="text-sm font-semibold text-primary underline">← Volver al blog</Link>
      <h1 className="text-3xl font-bold text-foreground">{post.title}</h1>
      {post.published_at && (
        <span className="text-sm text-muted-foreground">
          {new Date(post.published_at).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Bogota" })}
        </span>
      )}
      {post.cover_image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.cover_image_url}
          alt={post.title}
          decoding="async"
          fetchPriority="high"
          width={1200}
          height={675}
          className="aspect-video w-full rounded-md object-cover"
        />
      )}
      {/* Texto plano con saltos de línea: no se inyecta HTML. */}
      <article className="whitespace-pre-line leading-relaxed text-foreground">{post.content}</article>
    </main>
  );
}
