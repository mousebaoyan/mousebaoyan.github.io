import { milestones, phases } from "../data/calendar";
import { groups } from "../data/faq";
import { getPublishedExperiences } from "../lib/experiences";
import { getPublishedResources } from "../lib/resources";
import { getPublishedTalks, isAvailable } from "../lib/talks";
import { qqGroups } from "../site.config";

// 鼠兜（安卓 App）用的内容：保研日历，经验、资源和回放的列表，常见问题，以及两个群的群号。
// 正文在每一篇自己的地址后面，结尾的斜杠换成 .json：/experiences/submission-1.json。
// 改字段会影响装着旧版的人：只加，不改不删。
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
      school: data.school, target: data.target, excerpt: data.excerpt, tags: data.tags,
    })),
    resources: resources.map(({ id, data }) => ({
      url: `/resources/${id}/`, title: data.name, description: data.description, category: data.category,
    })),
    talks: talks.filter(isAvailable).map(({ id, data }) => ({
      // 只知道月份的写到月，和网页一样
      url: `/talks/${id}/`, title: data.title, date: day(data.date).slice(0, data.exactDate ? 10 : 7), speakers: data.speakers, summary: data.summary,
    })),
    faq: groups.flatMap((group) => group.questions.map((item, index) => ({
      url: `/faq/#${group.id}-${index + 1}`, title: item.question, group: group.title, answer: item.answer,
      link: item.link && { label: item.link.label, url: item.link.href },
    }))),
    groups: qqGroups.map(({ name, number, label, everyone }) => ({ name, number, label, everyone })),
  });
}
