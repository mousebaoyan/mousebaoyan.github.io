// 站点全局配置 —— 集中放置易变信息，后续维护只改这里
export const site = {
  url: "https://mousebaoyan.cn",
  name: "计算机保研鼠群",
  shortName: "保研鼠群",
  tagline: "计算机保研信息与经验交流",
  description:
    "计算机及相关方向同学的保研信息与互助社区：保研日历、实用资源、群友经验与直播回放",
  // 首页展示的群人数，人数变化时改这里
  memberCount: "1000+",
};

// QQ groups are ordered by audience: open community, then the dedicated community.
export const qqGroups = [
  {
    label: "面向全体同学",
    number: "832060453",
    everyone: true,
    name: "计算机保研鼠群",
    joinUrl:
      "https://qun.qq.com/universal-share/share?ac=1&authKey=hLBR7ahTMLL7dYZ1c1wWuoyC7Ic%2FI9mCTgIm7gb2wOyyz3ytDUYifEd8mVMgKj2s&busi_data=eyJncm91cENvZGUiOiI4MzIwNjA0NTMiLCJ0b2tlbiI6Im1hTktnbjRYSjJqRzJ2blFzSWF0SnR0emFWS0hKZmZYWjRIUmN3YVVJQXB1aG5lbGdMOGtJWVdZbTM0VFJON0IiLCJ1aW4iOiIxMjQwODQwMDc2In0%3D&data=d3fE0eXph07S3dC9rQhZt1ShYIsMKtOUB0GKrHyS7nlAXgqll75UyJMcU6SRHonRDfdoK13LXznPXBd1l46ZQA&svctype=4&tempid=h5_group_info",
  },
  {
    label: "仅面向四非同学",
    number: "742203503",
    everyone: false,
    name: "四非计算机保研鼠群",
    joinUrl: "https://qm.qq.com/q/20geYjRZlq",
  },
];

export const spacedNumber = (number: string) => number.replace(/(\d{3})(?=\d)/g, "$1 ");

// 鼠洞论坛 —— 网站只做展示，提问和讨论都到论坛；导航、首页、页脚、详情页和公告共用
export const forum = {
  name: "鼠洞",
  url: "https://bbs.mousebaoyan.cn",
  qaUrl: "https://bbs.mousebaoyan.cn/b/qa",
  feedbackUrl: "https://bbs.mousebaoyan.cn/b/feedback",
  // 网站不再收录新投稿，经验和资源都发到论坛对应版块
  experienceUrl: "https://bbs.mousebaoyan.cn/b/experience",
  toolsUrl: "https://bbs.mousebaoyan.cn/b/tools",
};

// 鼠钟 —— 各学院保研通知的截止提醒；导航、首页保研日历、页脚和公告共用
export const clock = {
  name: "鼠钟",
  url: "https://ddl.mousebaoyan.cn",
};

// 导航链接 —— Nav 与页脚共用
export const navLinks = [
  { href: "/", label: "首页" },
  { href: "/resources/", label: "保研资源" },
  { href: "/experiences/", label: "保研经验" },
  { href: "/talks/", label: "直播回放" },
  { href: "/faq/", label: "常见问题" },
];

// 站点公告 —— 每台设备首次访问时弹出，关掉后只在导航栏铃铛里查看
// 更新内容时一并修改 id，所有人会重新看到弹窗；撤下公告时改为 null
export const notice = {
  id: "2026-12-01-clock",
  date: "2026-12-01",
  status: "鼠钟已上线",
  title: `保研截止提醒「${clock.name}」上线了`,
  paragraphs: [
    `${clock.name}自动收集各高校学院官网的保研通知，包括夏令营、预推免、九推和冬令营，整理出报名时间和要点，每项都附原文链接，地址 ddl.mousebaoyan.cn。`,
    "所有人都可以浏览项目总表、院校清单和项目详情；订阅截止提醒、关注学院、记录报名进度需要登录，仅限鼠群成员，用鼠洞账号登录。",
    "通知由程序整理，难免有错，一切以学院官网的原文为准；发现错误可以在项目页反馈。",
  ],
  action: { label: `前往${clock.name}`, href: clock.url },
  signature: "鼠群管理组",
};
