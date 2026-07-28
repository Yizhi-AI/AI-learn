export const subjects = [
  {
    id: "verbal",
    number: "01",
    title: "言语理解",
    description: "片段阅读、逻辑填空、语句表达",
    promptUrl: "/prompts/verbal-v1.txt",
    customizable: false,
  },
  {
    id: "data",
    number: "02",
    title: "资料分析",
    description: "材料识别、公式方法、速算与陷阱",
    promptUrl: "/prompts/data-v1.txt",
    customizable: false,
  },
  {
    id: "judgment",
    number: "03",
    title: "判断推理",
    description: "定义、类比、逻辑与文字型判断题",
    promptUrl: "/prompts/judgment-text-v1.txt",
    customizable: false,
  },
  {
    id: "custom",
    number: "04",
    title: "其他科目",
    description: "待更新｜可自定义本次蒸馏提示词",
    promptUrl: "/prompts/custom-v1.txt",
    customizable: true,
  },
] as const;

export type SubjectId = (typeof subjects)[number]["id"];

export function getSubject(subjectId: string) {
  return subjects.find((subject) => subject.id === subjectId);
}
