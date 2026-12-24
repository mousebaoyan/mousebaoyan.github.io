import type { APIRoute } from "astro";
import { getPublishedResources } from "../../lib/resources";

// 鼠兜里直接显示的正文，列表在 /app.json；改字段的规矩也在那里。
export async function getStaticPaths() {
  return (await getPublishedResources()).map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

export const GET: APIRoute = ({ props: { entry } }) => Response.json({
  title: entry.data.name, description: entry.data.description, category: entry.data.category, link: entry.data.link, html: entry.rendered.html,
});
