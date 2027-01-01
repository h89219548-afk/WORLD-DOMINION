/** Every navigation destination, in order. */
export const SECTIONS = [
  ['overview', 'نظرة عامة', 'home'], ['government', 'الحكومة', 'bank'], ['economy', 'الاقتصاد', 'chart'], ['population', 'السكان', 'users'], ['resources', 'الموارد', 'cube'], ['infrastructure', 'البنية التحتية', 'build'], ['technology', 'التقنية', 'star'],
  ['military', 'الجيش', 'shield'], ['operations', 'العمليات العسكرية', 'target'], ['arsenal', 'شجرة الحرب', 'shield'], ['security', 'القواعد والتنظيمات', 'target'], ['intelligence', 'الاستخبارات', 'target'], ['power', 'السلطة والمؤامرات', 'alert'], ['rivalry', 'الحزب والجنرالات', 'users'], ['media', 'الإعلام', 'alert'],
  ['diplomacy', 'الدبلوماسية', 'link'], ['relations', 'العلاقات الخارجية', 'globe'], ['trade', 'التجارة', 'layers'], ['coldwar', 'الحرب الباردة', 'globe'],
  ['goals', 'الأهداف والدليل', 'star'], ['statistics', 'الإحصاءات الوطنية', 'list'], ['events', 'الأحداث', 'alert'], ['settings', 'الإعدادات', 'info'],
] as const;
export type SectionId = (typeof SECTIONS)[number][0];

/** The menu's groups, in the order of SECTIONS. */
export const GROUPS: { title: string; ids: SectionId[] }[] = [
  { title: 'دولتك', ids: ['overview', 'government', 'economy', 'population', 'resources', 'infrastructure', 'technology'] },
  { title: 'القوة والسياسة', ids: ['military', 'operations', 'arsenal', 'security', 'intelligence', 'power', 'rivalry', 'media'] },
  { title: 'العالم', ids: ['diplomacy', 'relations', 'trade', 'coldwar'] },
  { title: 'المتابعة', ids: ['goals', 'statistics', 'events', 'settings'] },
];
