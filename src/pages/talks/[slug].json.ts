import type { APIRoute } from "astro";
import { deckPdf, getPublishedTalks, isAvailable, slideImage, slidesFor, type Deck, type Talk } from "../../lib/talks";

// 鼠兜里直接显示的一场直播，课件一页一张图；列表在 /app.json，改字段的规矩也在那里。
export async function getStaticPaths() {
  return (await getPublishedTalks()).filter(isAvailable).map((talk) => ({ params: { slug: talk.id }, props: { talk } }));
}

const deckOf = (talk: Talk, deck: Deck) => {
  const { pages, aspectRatio } = slidesFor(talk, deck);
  const numbers = Array.from({ length: pages }, (_, index) => index + 1);
  const [width, height] = aspectRatio.split("/").map(Number);
  return {
    // 日历里的链接用它指到某一页：/talks/2024-05/#xingkong-5
    id: deck.id, title: deck.title, speaker: deck.speaker, pdf: deckPdf(talk, deck), ratio: width / height, chapters: deck.chapters,
    pages: numbers.map((page) => ({ thumb: slideImage(talk, deck, page, true), image: slideImage(talk, deck, page) })),
  };
};

export const GET: APIRoute = ({ props: { talk } }) => {
  const { title, date, exactDate, speakers, summary, bvid, duration, decks } = talk.data;
  return Response.json({
    // 只知道月份的写到月，和网页一样
    title, date: date.toISOString().slice(0, exactDate ? 10 : 7), speakers, summary, minutes: duration && Math.round(duration / 60),
    video: `https://www.bilibili.com/video/${bvid}/`, decks: decks.map((deck: Deck) => deckOf(talk, deck)),
  });
};
