import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { getLatestPosts } from "@/lib/queries/posts";

import { ArrowRightIcon, Container, SectionBadge, SectionGlow, SectionTitle } from "./shared";

type PostItem = {
  id: string | number;
  title: string;
  excerpt?: string | null;
  image: string;
  date?: string | null;
  /** Sin `href` la tarjeta no es un enlace (publicaciones de ejemplo). */
  href?: string;
};

/** Títulos e imágenes del sitio original: se muestran mientras no haya publicaciones en la BD. */
const FALLBACK_POSTS: PostItem[] = [
  {
    id: "fallback-1",
    title: "Cómo crear una cena elegante y acogedora en casa",
    image: "/images/home/blog-image-1.jpg",
  },
  {
    id: "fallback-2",
    title: "El arte de compartir una comida especial en pareja",
    image: "/images/home/blog-image-2.jpg",
  },
  {
    id: "fallback-3",
    title: "Sabores, risas y vistas: una comida perfecta al aire libre",
    image: "/images/home/blog-image-3.jpg",
  },
];

const POST_FALLBACK_IMAGE = "/images/home/blog-image-1.jpg";

function formatDate(value: string | null): string | null {
  if (!value) return null;
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function BlogShell({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-brand-carbon py-[50px] min-[993px]:py-[100px]">
      <SectionGlow position="top" />
      <Container>
        <div className="mx-auto mb-12 flex max-w-3xl flex-col items-center gap-5 text-center min-[993px]:mb-16">
          <SectionBadge centered>Últimas noticias</SectionBadge>
          <SectionTitle accent="publicaciones">Explora nuestras últimas</SectionTitle>
        </div>
        {children}
      </Container>
    </section>
  );
}

function PostCardContent({ post }: { post: PostItem }) {
  return (
    <>
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Image
          src={post.image}
          alt=""
          fill
          sizes="(max-width: 576px) 90vw, (max-width: 992px) 45vw, 380px"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-brand-night/70 via-transparent to-transparent"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        {post.date ? (
          <p className="text-xs font-bold uppercase tracking-[1px] text-brand-olive">{post.date}</p>
        ) : null}
        <h3 className="text-xl font-extrabold leading-snug text-brand-white transition-colors group-hover:text-brand-olive">
          {post.title}
        </h3>
        {post.excerpt ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-brand-gray">{post.excerpt}</p>
        ) : null}
        {post.href ? (
          <span className="mt-auto inline-flex items-center gap-2 border-t border-brand-divider pt-4 text-sm font-bold text-brand-olive">
            Leer más
            <span className="transition-transform group-hover:translate-x-1">
              <ArrowRightIcon />
            </span>
          </span>
        ) : null}
      </div>
    </>
  );
}

const CARD_CLASS =
  "group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-brand-divider bg-brand-night shadow-lg transition-[transform,box-shadow,border-color] duration-300";

export async function Blog() {
  let posts: PostItem[] = [];
  try {
    const rows = await getLatestPosts();
    posts = rows.map((row) => ({
      id: row.id,
      title: row.title,
      excerpt: row.excerpt,
      image: row.cover_image_url ?? POST_FALLBACK_IMAGE,
      date: formatDate(row.published_at),
      href: `/blog/${row.slug}`,
    }));
  } catch (error) {
    console.error(error);
  }

  if (posts.length === 0) posts = FALLBACK_POSTS;

  return (
    <BlogShell>
      <ul className="grid grid-cols-1 gap-6 min-[577px]:grid-cols-2 min-[993px]:grid-cols-3">
        {posts.map((post) => (
          <li key={post.id} className="flex">
            {post.href ? (
              <Link
                href={post.href}
                className={`${CARD_CLASS} hover:-translate-y-1 hover:border-brand-olive/60 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive`}
              >
                <PostCardContent post={post} />
              </Link>
            ) : (
              <article className={CARD_CLASS}>
                <PostCardContent post={post} />
              </article>
            )}
          </li>
        ))}
      </ul>
    </BlogShell>
  );
}

export function BlogSkeleton() {
  return (
    <BlogShell>
      <div
        role="status"
        aria-busy="true"
        className="grid animate-pulse grid-cols-1 gap-6 min-[577px]:grid-cols-2 min-[993px]:grid-cols-3"
      >
        <span className="sr-only">Cargando publicaciones…</span>
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="overflow-hidden rounded-2xl border border-brand-divider bg-brand-night"
          >
            <div className="aspect-[4/3] w-full bg-brand-white/10" />
            <div className="space-y-3 p-6">
              <div className="h-3 w-24 rounded bg-brand-white/10" />
              <div className="h-5 w-full rounded bg-brand-white/10" />
              <div className="h-5 w-2/3 rounded bg-brand-white/10" />
            </div>
          </div>
        ))}
      </div>
    </BlogShell>
  );
}
