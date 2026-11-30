import { basename, extname } from "node:path";
import sharp, { type Metadata, type Region } from "sharp";

const ALPHA_THRESHOLD = 10;
const MAX_SIZE = 1400;

export interface TrimmedImage {
    path: string;
    source: string;
    region: Region;
}

interface Measurement {
    source: string;
    metadata: Metadata;
    region: Region;
}

function getFilePath(source: string): string {
    return `public${source}`;
}

async function measure(source: string): Promise<Measurement | undefined> {
    try {
        const metadata = await sharp(getFilePath(source)).metadata();
        const isAnimated = (metadata.pages ?? 1) > 1;
        if (!metadata.hasAlpha || isAnimated) {
            return undefined;
        }
        const { info } = await sharp(getFilePath(source))
            .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: ALPHA_THRESHOLD })
            .toBuffer({ resolveWithObject: true });
        // Sharp reports the trim offsets as negative numbers.
        const left = -(info.trimOffsetLeft ?? 0);
        const top = -(info.trimOffsetTop ?? 0);
        return { source, metadata, region: { left, top, width: info.width, height: info.height } };
    } catch (error) {
        console.warn(`Could not trim ${source}: ${(error as Error).message}`);
        return undefined;
    }
}

function mergeRegions(regions: Region[]): Region {
    const left = Math.min(...regions.map((region) => region.left));
    const top = Math.min(...regions.map((region) => region.top));
    const right = Math.max(...regions.map((region) => region.left + region.width));
    const bottom = Math.max(...regions.map((region) => region.top + region.height));
    return { left, top, width: right - left, height: bottom - top };
}

// Versions of one drawing on equal canvases share a crop, so they stay aligned. Untrimmable images are undefined.
export async function trimTogether(folder: string, sources: string[]): Promise<(TrimmedImage | undefined)[]> {
    const measurements = await Promise.all(sources.map(measure));
    return measurements.map((measurement) => {
        if (!measurement) {
            return undefined;
        }
        const { source, metadata } = measurement;
        const sameCanvas = measurements.filter(
            (other) => other?.metadata.width === metadata.width && other?.metadata.height === metadata.height,
        );
        const region = mergeRegions(sameCanvas.flatMap((other) => (other ? [other.region] : [])));
        return { path: `${folder}/${basename(source, extname(source))}.webp`, source, region };
    });
}

export function renderTrimmedImage({ source, region }: TrimmedImage): Promise<Buffer> {
    return sharp(getFilePath(source))
        .extract(region)
        .resize({ width: MAX_SIZE, height: MAX_SIZE, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 90 })
        .toBuffer();
}
