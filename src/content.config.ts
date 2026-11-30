import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";
import { THUMBNAIL_TYPES } from "./lib/artwork-types";

// A cleared field may be saved by the CMS as null or "", which must not break the build.
const optionalText = z
    .string()
    .nullish()
    .transform((value) => value?.trim() || undefined);

function listOf<T extends z.ZodType>(item: T) {
    return z
        .array(item)
        .nullish()
        .transform((items) => items ?? []);
}

const url = z
    .string()
    .trim()
    .min(1)
    .transform((value) => (/^[a-z]+:/i.test(value) ? value : `https://${value}`));

const link = z.object({
    label: z.string(),
    url,
});

const thumbnailType = z.enum(THUMBNAIL_TYPES);

const carouselThumbnail = z.object({
    title: optionalText,
    video: optionalText,
    image: optionalText,
    channel: optionalText,
});

const thumbnailPrice = z.object({
    label: z.string(),
    badge: optionalText,
    price: z.string(),
});

const characterPrice = z.object({
    label: z.string(),
    head: z.string(),
    half: z.string(),
    full: z.string(),
});

// Each JSON file is edited as a whole by Pages CMS, so it becomes a single entry.
const loadWholeFile = (path: string) =>
    file(path, { parser: (text) => [{ id: "main", content: JSON.parse(text) }] });

const site = defineCollection({
    loader: loadWholeFile("src/content/site.json"),
    schema: z.object({
        content: z.object({
            name: z.string(),
            tagline: z.string(),
            avatar: z.string(),
            socials: listOf(link),
            buttons: listOf(link.extend({ color: z.enum(["blue", "red", "green"]) })),
            contactUrl: url,
            sections: z.object({
                thumbnails: z.string(),
                characters: z.string(),
                totalViews: z.string(),
                totalViewsLabel: z.string(),
            }),
        }),
    }),
});

const pricing = defineCollection({
    loader: loadWholeFile("src/content/pricing.json"),
    schema: z.object({
        content: z.object({
            thumbnails: z.object({
                promo: optionalText,
                bundleDeal: optionalText,
                one: thumbnailPrice,
                two: thumbnailPrice,
                three: thumbnailPrice,
            }),
            characters: z.object({
                sketch: characterPrice,
                flat: characterPrice,
                rendered: characterPrice,
                notes: listOf(z.string()),
            }),
            notes: listOf(z.string()),
        }),
    }),
});

const thumbnailCarousels = defineCollection({
    loader: loadWholeFile("src/content/thumbnail-carousels.json"),
    schema: z.object({
        content: z.object({
            one: listOf(carouselThumbnail),
            two: listOf(carouselThumbnail),
            three: listOf(carouselThumbnail),
        }),
    }),
});

const thumbnailGallery = defineCollection({
    loader: loadWholeFile("src/content/thumbnail-gallery.json"),
    schema: z.object({
        content: z.object({
            items: listOf(z.object({ image: z.string(), type: thumbnailType })),
        }),
    }),
});

const characterCarousel = defineCollection({
    loader: loadWholeFile("src/content/character-carousel.json"),
    schema: z.object({
        content: z.object({
            characters: listOf(
                z.object({
                    name: optionalText,
                    sketch: z.string(),
                    flat: z.string(),
                    rendered: z.string(),
                }),
            ),
        }),
    }),
});

const characterGallery = defineCollection({
    loader: loadWholeFile("src/content/character-gallery.json"),
    schema: z.object({
        content: z.object({
            items: listOf(z.object({ image: z.string(), title: optionalText })),
        }),
    }),
});

const reviews = defineCollection({
    loader: loadWholeFile("src/content/reviews.json"),
    schema: z.object({
        content: z.object({
            reviews: listOf(
                z.object({
                    name: z.string(),
                    channel: optionalText,
                    subscribers: optionalText,
                    quote: z.string(),
                    avatar: optionalText,
                }),
            ),
        }),
    }),
});

const terms = defineCollection({
    loader: loadWholeFile("src/content/terms.json"),
    schema: z.object({
        content: z.object({
            title: z.string(),
            sections: listOf(
                z.object({
                    heading: optionalText,
                    text: z.string(),
                }),
            ),
        }),
    }),
});

export const collections = { site, pricing, thumbnailCarousels, thumbnailGallery, characterCarousel, characterGallery, reviews, terms };
