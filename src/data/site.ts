export interface NavChild {
  label: string;
  href: string;
  desc: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavChild[];
}

export const SITE_CONFIG = {
  brandCn: '免费机场',
  brandEn: 'FreeAirport',
  brandShort: 'FA',
  domain: 'freeairport.blog',
  origin: 'https://freeairport.blog',
  language: 'zh-CN',
  slogan: '免费额度，够用多久？',
  proposition: '看懂免费条件，算清真实成本。',
  heroSubtitle: '分清长期免费、限时试用与付费订阅，根据流量需求，找到适合自己的选择。',
  defaultTitle: '免费机场指南｜免费额度、限时试用与低价套餐比较 - 免费机场',
  defaultDescription:
    '了解免费机场的额度、试用期限与使用限制，通过流量计算器、套餐对比和客户端指南，判断免费资源是否满足需求，并比较付费替代方案。',
  telegram: '@yzq1529561465',
  telegramUrl: 'https://t.me/yzq1529561465',
  contactDisclaimer: '本站联系方式仅用于本站反馈、内容纠错及相关沟通，不冒充任何第三方品牌客服。',
  affiliateDisclosure: '含推广链接，通过链接注册可能为本站带来佣金。商业展示顺序不影响计算器、预算筛选与客观研究排序。',
  methodologyVersion: 'V1.0',
  lastReviewedAt: '2026-12-31',
  /**
   * 全站商业推广入口总开关：
   * 设为 false 时关闭全部推广链接出口，整站知识体系、研究图表、品牌档案与8项计算工具仍可独立完整使用。
   */
  enableAffiliateLinks: true,
  /**
   * 公开发布模式开关：
   * private_review_package 表示当前为待审核静态交付包；正式公开上线前需显式切换并核对 robots.txt。
   */
  publishMode: 'private_review_package' as 'private_review_package' | 'production_public',
} as const;

export const MAIN_NAV: NavItem[] = [
  {
    label: '免费指南',
    href: '/free-airport/',
    children: [
      { label: '免费机场完整指南', href: '/free-airport/', desc: '长期免费、试用、额度与替代方案' },
      { label: '长期免费计划判断', href: '/free-airport/long-term/', desc: '如何识别可持续免费条件' },
      { label: '限时试用与到期规则', href: '/free-airport/trial/', desc: '试用期限、续费与付款方式核对' },
      { label: '免费额度与重置管理', href: '/free-airport/quota/', desc: '自然月、30天与一次性额度' },
      { label: '安全与风险判断', href: '/free-airport/safety/', desc: '隐私边界、限制条件与避坑清单' },
      { label: '免费与付费真实对比', href: '/compare/free-vs-paid/', desc: '成本、额度与稳定性证据对照' },
    ],
  },
  {
    label: '机场品牌库',
    href: '/brands/',
    children: [
      { label: '全部 34 家品牌数据库', href: '/brands/', desc: '筛选、搜索、数据完整度与状态' },
      { label: '可信云专题档案', href: '/brands/kexinyun/', desc: '年付96元(60GB/月)等6个套餐详情' },
      { label: '可信云套餐明细', href: '/brands/kexinyun/plans/', desc: '月付、年付与不限时包成本拆解' },
      { label: '可信云优惠码核验', href: '/brands/kexinyun/coupon/', desc: 'kexin888 核验状态与适用范围' },
      { label: '套餐并排比较器', href: '/tools/plan-comparison/', desc: '2-4个套餐透明对比' },
    ],
  },
  {
    label: '省钱指南',
    href: '/budget-airport/',
    children: [
      { label: '低预算订阅指南', href: '/budget-airport/', desc: '预算敏感与轻量用户决策框架' },
      { label: '年付与月付成本对比', href: '/compare/monthly-vs-annual/', desc: '一次付款与月均折算的真实差别' },
      { label: '一次性流量与周期流量', href: '/compare/quota-vs-time/', desc: '不限时流量包的真实单价' },
      { label: '隐性成本与续费陷阱', href: '/budget-airport/hidden-costs/', desc: '倍率、续费涨价与闲置浪费' },
      { label: '预算方案选择器', href: '/tools/budget-selector/', desc: '按月预算与流量硬性筛选' },
    ],
  },
  {
    label: '客户端',
    href: '/clients/',
    children: [
      { label: '客户端知识中心', href: '/clients/', desc: '全平台兼容性与维护状态' },
      { label: 'Windows 客户端', href: '/clients/windows/', desc: '桌面端开源与常见客户端' },
      { label: 'macOS 客户端', href: '/clients/macos/', desc: 'Apple Silicon 与 Intel 兼容说明' },
      { label: 'Android 客户端', href: '/clients/android/', desc: '开源内核与官方发布渠道' },
      { label: 'iOS 客户端', href: '/clients/ios/', desc: 'App Store 付费/免费应用区分' },
      { label: 'Linux 客户端', href: '/clients/linux/', desc: '命令行内核与桌面客户端' },
    ],
  },
  {
    label: '免费资源',
    href: '/free-resources/',
    children: [
      { label: '免费资源总览', href: '/free-resources/', desc: '许可协议、免费范围与商用边界' },
      { label: '免费软件与开源工具', href: '/software/', desc: '按11类用户任务组织的免费工具' },
      { label: 'AI 工具免费额度', href: '/ai-tools/', desc: '网页版、应用与API免费权益区分' },
      { label: 'AI 短剧与漫剧制作', href: '/ai-creation/', desc: '合规原创流程、工具与预算' },
      { label: '免费授权素材', href: '/free-resources/materials/', desc: 'CC0/商用许可与归属核对' },
    ],
  },
  {
    label: '研究室',
    href: '/research/',
    children: [
      { label: '原创研究室首页', href: '/research/', desc: '8项独立消费与数据研究框架' },
      { label: '机场流量成本研究', href: '/research/traffic-cost/', desc: '标准化单价与实际使用成本' },
      { label: '年付折算研究', href: '/research/annual-cost/', desc: '96元÷12个月=8元/月与资金占用' },
      { label: '流量重置规则研究', href: '/research/quota-reset/', desc: '自然月、30天与重置盲区' },
      { label: '免费条件观察', href: '/research/free-conditions/', desc: '12类免费权益分类与核验机制' },
      { label: '研究方法论', href: '/research/methodology/', desc: '证据分级、公式与透明度口径' },
    ],
  },
  {
    label: '实用工具',
    href: '/tools/',
    children: [
      { label: '全部 8 项工具中心', href: '/tools/', desc: '全部浏览器本地计算，不上传数据' },
      { label: 'FreeAirport 免费额度计算器', href: '/tools/traffic-calculator/', desc: '剩余额度与日均用量估算可用天数' },
      { label: '月度流量预算器', href: '/tools/monthly-usage/', desc: '结合倍率与预留比例估算需求' },
      { label: '订阅真实成本计算器', href: '/tools/real-cost/', desc: '月均折算、名义与实际单价' },
      { label: '免费条件检查器', href: '/tools/free-condition-checker/', desc: '7维度识别免费计划真实属性' },
      { label: '客户端兼容性查询', href: '/tools/client-finder/', desc: '按操作系统与协议查询官方入口' },
    ],
  },
];
