import type { Task, Priority } from '../types.js';
import { parseNaturalDate } from './date-utils';

export interface ParsedTask {
  title: string;
  priority?: Priority;
  dueDate?: Date;
  labels: string[];
  project?: string;
  estimatedMinutes?: number;
}

export const parseTaskInput = (input: string): ParsedTask => {
  let text = input.trim();
  const result: ParsedTask = {
    title: '',
    labels: [],
  };
  
  // Extract priority: p:cao, priority:high, ưu tiên: cao
  const priorityPatterns = [
    { pattern: /p:\s*(cao|high|trung bình|medium|thấp|low)/i, map: { cao: 'high', high: 'high', 'trung bình': 'medium', medium: 'medium', thấp: 'low', low: 'low' } },
    { pattern: /priority:\s*(cao|high|trung bình|medium|thấp|low)/i, map: { cao: 'high', high: 'high', 'trung bình': 'medium', medium: 'medium', thấp: 'low', low: 'low' } },
    { pattern: /ưu tiên:\s*(cao|high|trung bình|medium|thấp|low)/i, map: { cao: 'high', high: 'high', 'trung bình': 'medium', medium: 'medium', thấp: 'low', low: 'low' } },
  ];
  
  for (const { pattern, map } of priorityPatterns) {
    const match = text.match(pattern);
    if (match) {
      const priorityText = match[1].toLowerCase();
      result.priority = map[priorityText as keyof typeof map] as Priority;
      text = text.replace(pattern, '').trim();
    }
  }
  
  // Extract labels: #tag
  const labelMatches = text.match(/#(\w+)/g);
  if (labelMatches) {
    result.labels = labelMatches.map(match => match.substring(1));
    text = text.replace(/#\w+/g, '').trim();
  }
  
  // Extract project: project:name, @project
  const projectPatterns = [
    /project:\s*(\w+)/i,
    /@(\w+)/,
  ];
  
  for (const pattern of projectPatterns) {
    const match = text.match(pattern);
    if (match) {
      result.project = match[1];
      text = text.replace(pattern, '').trim();
    }
  }
  
  // Extract time estimates: 30m, 1h, 2 hours
  const timePatterns = [
    /(\d+)\s*h(?:ours?)?/i,
    /(\d+)\s*m(?:in(?:utes?)?)?/i,
  ];
  
  for (const pattern of timePatterns) {
    const match = text.match(pattern);
    if (match) {
      const value = parseInt(match[1]);
      if (pattern.source.includes('h')) {
        result.estimatedMinutes = value * 60;
      } else {
        result.estimatedMinutes = value;
      }
      text = text.replace(pattern, '').trim();
    }
  }
  
  // Extract date/time: "vào 2h chiều mai", "thứ 5", "ngày 15/12"
  const datePatterns = [
    /vào\s+(.+?)(?:\s|$)/i,
    /(thứ\s+\d+|ngày\s+\d+\/\d+|\d+\/\d+)/i,
  ];
  
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      const dateText = match[1] || match[0];
      const parsedDate = parseNaturalDate(dateText);
      if (parsedDate) {
        result.dueDate = parsedDate;
        text = text.replace(pattern, '').trim();
      }
    }
  }
  
  // Clean up remaining text (remove extra spaces, commas)
  result.title = text.replace(/\s+/g, ' ').replace(/^,\s*|\s*,$/g, '').trim();
  
  return result;
};

export const createTaskFromParsed = (parsed: ParsedTask): Omit<Task, 'id' | 'createdAt' | 'status'> => {
  return {
    title: parsed.title || 'Untitled Task',
    priority: parsed.priority || 'medium',
    dueDate: parsed.dueDate,
    labels: parsed.labels,
    project: parsed.project,
    estimatedMinutes: parsed.estimatedMinutes,
  };
};

