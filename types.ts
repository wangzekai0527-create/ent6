export type Page = 'Home' | 'Services' | 'Shop' | 'Community' | 'Profile' | 'Upload' | 'PostDetail' | 'PetAICompanion';

export interface Comment {
    user: string;
    avatar: string;
    text: string;
}

export interface Post {
    id: number;
    emoji: string;
    title: string;
    user: string;
    likes: number;
    avatar: string;
    image?: string | null;
    comments: Comment[];
}

export interface Product {
    id: number;
    icon: React.ReactElement;
    name: string;
    desc: string;
    price: number;
    tag: string;
    tagColor: string;
}