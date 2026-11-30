import { getEntry, type CollectionEntry } from "astro:content";
import { CHARACTER_TYPES, THUMBNAIL_TYPES } from "./artwork-types";
import type { CardGroup, GalleryCard } from "./gallery-card";
import { getImageRatio } from "./image-ratio";
import { withBase } from "./url";
import { formatCount, getVideoId, loadYouTubeStats, type YouTubeStats } from "./youtube";

type Thumbnail = CollectionEntry<"thumbnailCarousels">["data"]["content"]["one"][number];
type Review = CollectionEntry<"reviews">["data"]["content"]["reviews"][number];

export const THUMBNAIL_GALLERY_URL = withBase("/gallery/thumbnails/");
export const CHARACTER_GALLERY_URL = withBase("/gallery/characters/");

function requireEntry<T>(entry: T | undefined): T {
    if (!entry) {
        throw new Error("A content file in src/content is missing");
    }
    return entry;
}

export async function loadSite() {
    return requireEntry(await getEntry("site", "main")).data.content;
}

export async function loadPricing() {
    return requireEntry(await getEntry("pricing", "main")).data.content;
}

export async function loadTerms() {
    return requireEntry(await getEntry("terms", "main")).data.content;
}

function getThumbnailImage(thumbnail: Thumbnail, stats: YouTubeStats): string | undefined {
    if (thumbnail.image) {
        return withBase(thumbnail.image);
    }
    const videoId = getVideoId(thumbnail.video);
    return stats.getVideo(thumbnail.video)?.thumbnail ?? (videoId && `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`);
}

function toThumbnailCards(thumbnail: Thumbnail, stats: YouTubeStats, reviewsByChannelId: Map<string, Review>): GalleryCard[] {
    const image = getThumbnailImage(thumbnail, stats);
    if (!image) {
        return [];
    }
    const video = stats.getVideo(thumbnail.video);
    const channelId = stats.getChannelId(thumbnail.channel) ?? video?.channelId;
    const channel = stats.getChannel(channelId);
    const review = channelId ? reviewsByChannelId.get(channelId) : undefined;
    return [
        {
            title: thumbnail.title ?? video?.title ?? "Thumbnail",
            image,
            videoUrl: thumbnail.video,
            views: video ? formatCount(video.views) : undefined,
            likes: video?.likes === undefined ? undefined : formatCount(video.likes),
            channelName: channel?.title ?? review?.name,
            channelAvatar: channel?.avatar ?? (review?.avatar && withBase(review.avatar)),
            review: review && { name: review.name, quote: review.quote },
        },
    ];
}

function fillFromYouTube(review: Review, stats: YouTubeStats) {
    const channel = stats.getChannel(review.channel);
    return {
        name: review.name,
        quote: review.quote,
        avatar: review.avatar ? withBase(review.avatar) : channel?.avatar,
        subscribers: channel?.subscribers === undefined ? review.subscribers : formatCount(channel.subscribers),
    };
}

export async function loadThumbnails() {
    const pricing = await loadPricing();
    const carousels = requireEntry(await getEntry("thumbnailCarousels", "main")).data.content;
    const gallery = requireEntry(await getEntry("thumbnailGallery", "main")).data.content.items;
    const { reviews } = requireEntry(await getEntry("reviews", "main")).data.content;
    const thumbnails = THUMBNAIL_TYPES.flatMap((type) => carousels[type]);
    const stats = await loadYouTubeStats(
        [...reviews, ...thumbnails].map((entry) => entry.channel),
        thumbnails.map((thumbnail) => thumbnail.video),
    );
    const reviewsByChannelId = new Map(
        reviews.flatMap((review) => {
            const channelId = stats.getChannelId(review.channel);
            return channelId ? [[channelId, review] as const] : [];
        }),
    );

    const tiers = THUMBNAIL_TYPES.map((type) => {
        const { label, badge, price } = pricing.thumbnails[type];
        const items = carousels[type].flatMap((thumbnail) => toThumbnailCards(thumbnail, stats, reviewsByChannelId));
        const group: CardGroup = { id: `thumbnails-${type}`, label, shape: "landscape", items };
        const galleryItems = gallery
            .filter((thumbnail) => thumbnail.type === type)
            .map((thumbnail) => ({ title: `${label} thumbnail`, image: withBase(thumbnail.image) }));
        return { badge, price, group, galleryGroup: { ...group, items: [...items, ...galleryItems] } };
    });
    return {
        tiers,
        galleryGroups: tiers.map((tier) => tier.galleryGroup).filter((group) => group.items.length > 0),
        reviews: reviews.map((review) => fillFromYouTube(review, stats)),
        avatars: stats.avatars,
        totalViews: stats.totalViews,
    };
}

export async function loadCharacterStyles() {
    const pricing = await loadPricing();
    const { characters } = requireEntry(await getEntry("characterCarousel", "main")).data.content;
    return CHARACTER_TYPES.map((type) => {
        const { label, head, half, full } = pricing.characters[type];
        const group: CardGroup = {
            id: `characters-${type}`,
            label,
            shape: "portrait",
            items: characters.map((character) => ({
                title: character.name ? `${character.name} (${label})` : `${label} character`,
                image: withBase(character[type]),
            })),
        };
        return { prices: { head, half, full }, group };
    });
}

export async function loadCharacterGallery() {
    const { items } = requireEntry(await getEntry("characterGallery", "main")).data.content;
    const group: CardGroup = {
        id: "characters-gallery",
        label: "Characters",
        shape: "free",
        items: items.map((item) => ({ title: item.title ?? "", image: withBase(item.image) })),
    };
    return { group, ratios: await Promise.all(items.map((item) => getImageRatio(item.image))) };
}
