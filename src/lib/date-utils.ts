import { format, startOfWeek, endOfWeek, addDays, parse, isToday, isTomorrow, addWeeks } from 'date-fns';

export const formatTaskDate = (date: Date): string => {
  if (isToday(date)) return 'Hôm nay';
  if (isTomorrow(date)) return 'Ngày mai';
  return format(date, 'dd/MM/yyyy');
};

export const formatTime = (date: Date): string => {
  return format(date, 'HH:mm');
};

export const getWeekRange = (date: Date = new Date()) => {
  const start = startOfWeek(date, { weekStartsOn: 1 }); // Monday
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return { start, end };
};

export const getWeekDays = (weekStart: Date): Date[] => {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
};

export const getNextWeekStart = (currentWeekStart: Date): Date => {
  return addWeeks(currentWeekStart, 1);
};

export const parseNaturalDate = (text: string, baseDate: Date = new Date()): Date | null => {
  const lowerText = text.toLowerCase().trim();
  
  // "hôm nay", "today"
  if (lowerText.includes('hôm nay') || lowerText.includes('today')) {
    return baseDate;
  }
  
  // "ngày mai", "tomorrow"
  if (lowerText.includes('ngày mai') || lowerText.includes('tomorrow')) {
    return addDays(baseDate, 1);
  }
  
  // "thứ X" (Monday, Tuesday, etc.)
  const dayNames = ['chủ nhật', 'thứ 2', 'thứ 3', 'thứ 4', 'thứ 5', 'thứ 6', 'thứ 7'];
  const dayIndex = dayNames.findIndex(day => lowerText.includes(day));
  if (dayIndex !== -1) {
    const currentDay = baseDate.getDay();
    let daysToAdd = dayIndex - currentDay;
    if (daysToAdd <= 0) daysToAdd += 7;
    return addDays(baseDate, daysToAdd);
  }
  
  // "Xh chiều", "Xh sáng", "X:XX"
  const timeMatch = lowerText.match(/(\d{1,2})h?\s*(chiều|sáng|pm|am)?/i);
  if (timeMatch) {
    let hours = parseInt(timeMatch[1]);
    const period = timeMatch[2]?.toLowerCase();
    
    if (period === 'chiều' || period === 'pm') {
      if (hours < 12) hours += 12;
    } else if (period === 'sáng' || period === 'am') {
      if (hours === 12) hours = 0;
    }
    
    const result = new Date(baseDate);
    result.setHours(hours, 0, 0, 0);
    return result;
  }
  
  // Try parsing as standard date format
  try {
    const parsed = parse(lowerText, 'dd/MM/yyyy', baseDate);
    if (!isNaN(parsed.getTime())) return parsed;
  } catch {
    // Ignore parse errors
  }
  
  return null;
};

