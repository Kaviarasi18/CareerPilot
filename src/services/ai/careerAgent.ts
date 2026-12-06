
import {
  CareerRecommendation,
  LearningOutcome,
  SkillGapSummary,
  SkillItem,
  UserProfile
} from '../../types';

export interface CareerAgentContext {
  profile: UserProfile;
  skills: SkillItem[];
  skillGap: SkillGapSummary | null;
  careers: CareerRecommendation[];
  learningOutcomes: LearningOutcome[];
}

export interface CareerAgentMessage {
  role: 'user' | 'assistant';
  content: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

async function handleAgentRequest(
  endpoint: string,
  message: string,
  context: CareerAgentContext,
  history: CareerAgentMessage[],
  responseKey: 'reply' | 'response'
): Promise<string> {

  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured');
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message,
        ...context,
        history
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
      data.error ||
      'Agent request failed'
    );
  }

  return data[responseKey];
}

export async function askCareerAgent(
  message: string,
  context: CareerAgentContext,
  history: CareerAgentMessage[] = []
): Promise<string> {

  return handleAgentRequest(
    '/api/agent/career-coach',
    message,
    context,
    history,
    'reply'
  );
}

export async function askLearningPlanAgent(
  message: string,
  context: CareerAgentContext,
  history: CareerAgentMessage[] = []
): Promise<string> {

  return handleAgentRequest(
    '/api/agents/learning-plan',
    message,
    context,
    history,
    'response'
  );
}
