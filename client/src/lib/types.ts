export type SkillProfile = {
  slug: string;
  name: string;
  group: string;
  short: string;
  learned: string;
  applied: string;
  result: string;
  tools: readonly string[];
};

export type Certificate = {
  slug: string;
  title: string;
  issuer: string;
  focus: string;
  description: string;
};
