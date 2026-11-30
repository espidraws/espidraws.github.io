import type { APIRoute, GetStaticPaths } from "astro";
import { loadTrimmedImages } from "../../lib/portfolio";
import { renderTrimmedImage, type TrimmedImage } from "../../lib/trimmed-images";

export const getStaticPaths = (async () => {
    const images = await loadTrimmedImages();
    return images.map((image) => ({ params: { path: image.path }, props: { image } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ image: TrimmedImage }> = async ({ props }) =>
    new Response(new Uint8Array(await renderTrimmedImage(props.image)), { headers: { "Content-Type": "image/webp" } });
