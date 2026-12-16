import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerPostPublico } from "@/lib/blog/posts";

type Props = { params: Promise<{ slug: string }> };

function sanitizarHtmlBasico(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<(iframe|object|embed|form)[\s\S]*?>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(iframe|object|embed|form)\b[^>]*\/?>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(href|src)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, ' $1="#"')
    .replace(/\s(href|src)\s*=\s*javascript:[^\s>]+/gi, ' $1="#"');
}

function pareceHtml(contenido: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(contenido);
}

export default async function PostPage({ params }: Props) {
  const post = await obtenerPostPublico((await params).slug);
  if (!post) notFound(); // Borradores y slugs inexistentes dan 404.

  const contenido = post.content ?? "";
  const mostrarHtml = pareceHtml(contenido);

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
      {mostrarHtml ? (
        <article
          className="leading-relaxed text-foreground [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary [&_a]:underline [&_strong]:font-semibold [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-xl [&_h3]:font-semibold"
          dangerouslySetInnerHTML={{ __html: sanitizarHtmlBasico(contenido) }}
        />
      ) : (
        <article className="whitespace-pre-line leading-relaxed text-foreground">{contenido}</article>
      )}
    </main>
  );
}
