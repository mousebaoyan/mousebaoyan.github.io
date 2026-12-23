import { milestones, phases } from "../data/calendar";
import { groups } from "../data/faq";
import { getPublishedExperiences } from "../lib/experiences";
import { getPublishedResources } from "../lib/resources";
import { getPublishedTalks, isAvailable } from "../lib/talks";

// 鼠兜（安卓 App）用的内容：保研日历，以及经验、资源、回放和常见问题的列表。
// 正文不在里面，App 里点开就是对应的网页。改字段会影响装着旧版的人：只加，不改不删。
export async function GET() {
  const [experiences, resources, talks] = await Promise.all([
    getPublishedExperiences(),
    getPublishedResources(),
    getPublishedTalks(),
  ]);
  const day = (date: Date) => date.toISOString().slice(0, 10);
  return Response.json({
    phases: phases.map(({ id, name, start, range, goal, todo, links }) => ({
      id, name, start, range, goal, todo,
      links: links.map(({ label, href }) => ({ label, url: href })),
    })),
    milestones: Object.values(milestones).flat(),
    experiences: experiences.map(({ id, data }) => ({
      url: `/experiences/${id}/`, title: data.title, author: data.author, date: day(data.date),
      school: data.school, target: data.target, excerpt: data.excerpt,
    })),
    resources: resources.map(({ id, data }) => ({
      url: `/resources/${id}/`, title: data.name, description: data.description, category: data.category,
    })),
    talks: talks.filter(isAvailable).map(({ id, data }) => ({
      // 只知道月份的写到月，和网页一样
      url: `/talks/${id}/`, title: data.title, date: day(data.date).slice(0, data.exactDate ? 10 : 7), speakers: data.speakers, summary: data.summary,
    })),
    faq: groups.flatMap((group) => group.questions.map((item, index) => ({
      url: `/faq/#${group.id}-${index + 1}`, title: item.question,
    }))),
  });
}
