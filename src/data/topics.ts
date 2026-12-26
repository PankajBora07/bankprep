import { SubjectId, Topic } from '../types';
import { QUANT_TOPICS } from './topicsQuant';
import { REASONING_TOPICS } from './topicsReasoning';
import { ENGLISH_TOPICS } from './topicsEnglish';
import { GA_TOPICS } from './topicsGA';
import { COMPUTER_TOPICS } from './topicsComputer';

export const ALL_TOPICS: Topic[] = [
  ...QUANT_TOPICS,
  ...REASONING_TOPICS,
  ...ENGLISH_TOPICS,
  ...GA_TOPICS,
  ...COMPUTER_TOPICS,
];

export const getTopicsBySubject = (topics: Topic[], subjectId: SubjectId) =>
  topics.filter((t) => t.subjectId === subjectId);

export const findTopicBySlug = (topics: Topic[], slug: string) =>
  topics.find((t) => t.slug === slug || t.id === slug);
