export type QuestState = {
  id: string;
  title: string;
  giver: string;
  description: string;
  objective: string;
  status: "available" | "active" | "complete";
  progress: number;
  target: number;
};
