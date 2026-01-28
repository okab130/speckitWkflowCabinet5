/**
 * Date Formatting Utilities
 * 
 * Format timestamps to Japanese date format
 * Supports multiple formats for different display contexts
 */

// Japanese day/month names
const japaneseMonths = [
  '1月', '2月', '3月', '4月', '5月', '6月',
  '7月', '8月', '9月', '10月', '11月', '12月'
];

const japaneseDays = ['日', '月', '火', '水', '木', '金', '土'];

/**
 * Format date to Japanese format: 2024年1月15日 (Monday)
 * 
 * @param date - Date to format
 * @returns Formatted date string
 */
export const formatDateJapanese = (date: Date | string): string => {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return '無効な日付';
  }
  
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const dayOfWeek = japaneseDays[d.getDay()];
  
  return `${year}年${month}月${day}日 (${dayOfWeek})`;
};

/**
 * Format date to short Japanese format: 2024/1/15
 * 
 * @param date - Date to format
 * @returns Formatted date string
 */
export const formatDateJapaneseShort = (date: Date | string): string => {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return '無効な日付';
  }
  
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  
  return `${year}/${month}/${day}`;
};

/**
 * Format datetime to Japanese format: 2024年1月15日 14:30:45
 * 
 * @param date - Date to format
 * @returns Formatted datetime string
 */
export const formatDateTimeJapanese = (date: Date | string): string => {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return '無効な日付';
  }
  
  const dateStr = formatDateJapanese(d);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  
  return `${dateStr} ${hours}:${minutes}:${seconds}`;
};

/**
 * Format time to Japanese format: 14:30:45
 * 
 * @param date - Date to format
 * @returns Formatted time string
 */
export const formatTimeJapanese = (date: Date | string): string => {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return '無効な時刻';
  }
  
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  
  return `${hours}:${minutes}:${seconds}`;
};

/**
 * Format relative time in Japanese: "2時間前", "1日前", など
 * 
 * @param date - Date to format
 * @returns Relative time string
 */
export const formatRelativeTimeJapanese = (date: Date | string): string => {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return '無効な日付';
  }
  
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);
  
  if (diffSec < 60) {
    return '今';
  }
  if (diffMin < 60) {
    return `${diffMin}分前`;
  }
  if (diffHour < 24) {
    return `${diffHour}時間前`;
  }
  if (diffDay < 7) {
    return `${diffDay}日前`;
  }
  if (diffWeek < 4) {
    return `${diffWeek}週間前`;
  }
  if (diffMonth < 12) {
    return `${diffMonth}ヶ月前`;
  }
  
  return `${diffYear}年前`;
};

/**
 * Get day of week in Japanese
 * 
 * @param date - Date to get day of week for
 * @returns Japanese day name
 */
export const getDayOfWeekJapanese = (date: Date | string): string => {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return '無効な日付';
  }
  
  return japaneseDays[d.getDay()];
};

/**
 * Format date range in Japanese: 2024年1月15日 - 2024年1月31日
 * 
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Formatted date range string
 */
export const formatDateRangeJapanese = (startDate: Date | string, endDate: Date | string): string => {
  return `${formatDateJapaneseShort(startDate)} - ${formatDateJapaneseShort(endDate)}`;
};

export default {
  formatDateJapanese,
  formatDateJapaneseShort,
  formatDateTimeJapanese,
  formatTimeJapanese,
  formatRelativeTimeJapanese,
  getDayOfWeekJapanese,
  formatDateRangeJapanese,
};
