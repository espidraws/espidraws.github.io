import type { APIRoute, GetStaticPaths } from "astro";
import { loadThumbnails } from "../../lib/portfolio";

export const getStaticPaths = (async () => {
    const { avatars } = await loadThumbnails();
    return Object.entries(avatars).map(([channel, { base64 }]) => ({ params: { channel }, props: { base64 } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ base64: string }> = ({ props }) =>
    new Response(Buffer.from(props.base64, "base64"), { headers: { "Content-Type": "image/jpeg" } });
