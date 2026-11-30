import { imageMetadata } from "astro/assets/utils";
import { readFile } from "node:fs/promises";

const UNKNOWN_RATIO = 1;

// Takes the public path stored by the CMS, such as /uploads/characters/flat.webp.
export async function getImageRatio(publicPath: string): Promise<number> {
    try {
        const { width, height } = await imageMetadata(await readFile(`public${publicPath}`), publicPath);
        return width / height;
    } catch (error) {
        console.warn(`Could not measure ${publicPath}: ${(error as Error).message}`);
        return UNKNOWN_RATIO;
    }
}
