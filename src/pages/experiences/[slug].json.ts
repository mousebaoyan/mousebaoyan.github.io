import type { APIRoute } from "astro";
import { getPublishedExperiences, readingStats } from "../../lib/experiences";

// 鼠兜里直接显示的正文，列表在 /app.json；改字段的规矩也在那里。
export async function getStaticPaths() {
  return (await getPublishedExperiences()).map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

export const GET: APIRoute = ({ props: { entry } }) => Response.json({
  title: entry.data.title, author: entry.data.author, date: entry.data.date.toISOString().slice(0, 10),
  school: entry.data.school, target: entry.data.target, tags: entry.data.tags,
  minutes: readingStats(entry.body).minutes, html: entry.rendered.html,
});
