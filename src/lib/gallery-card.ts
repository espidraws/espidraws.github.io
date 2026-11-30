export interface GalleryCard {
    title: string;
    image: string;
    videoUrl?: string;
    views?: string;
    likes?: string;
    channelName?: string;
    channelAvatar?: string;
    review?: { name: string; quote: string };
}

export interface CardGroup {
    id: string;
    label: string;
    shape: "landscape" | "portrait" | "free";
    items: GalleryCard[];
    galleryUrl?: string;
}
