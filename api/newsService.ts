import { HOUR, wynnFetch } from './wynnClient';

export interface NewsItem {
    title: string;
    date: string;
    forumThread: string;
    author: string;
    content: string;
    comments: string;
}

export const NewsService = {
    getLatest: (revalidate = HOUR) => {
        return wynnFetch<NewsItem[]>('/latest-news', { revalidate });
    },
};
