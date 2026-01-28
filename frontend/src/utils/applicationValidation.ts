import dayjs, { Dayjs } from 'dayjs';

/**
 * Validation utilities for workflow application forms
 */

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

/**
 * Validate required field
 */
export const validateRequired = (value: any, fieldName: string): ValidationResult => {
  if (value === null || value === undefined || value === '') {
    return {
      valid: false,
      message: `${fieldName}は必須です`,
    };
  }
  return { valid: true };
};

/**
 * Validate phone number format
 */
export const validatePhoneNumber = (phone: string): ValidationResult => {
  if (!phone || phone.trim() === '') {
    return {
      valid: false,
      message: '電話番号を入力してください',
    };
  }

  // Allow formats: 090-1234-5678, 09012345678, 03-1234-5678, etc.
  const phoneRegex = /^[0-9-]+$/;
  if (!phoneRegex.test(phone)) {
    return {
      valid: false,
      message: '正しい電話番号形式で入力してください（数字とハイフンのみ）',
    };
  }

  // Remove hyphens and check length
  const digitsOnly = phone.replace(/-/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 11) {
    return {
      valid: false,
      message: '電話番号は10桁または11桁で入力してください',
    };
  }

  return { valid: true };
};

/**
 * Validate date range (start must be before end)
 */
export const validateDateRange = (
  startDate: Dayjs | string,
  endDate: Dayjs | string,
  fieldName = '日付'
): ValidationResult => {
  const start = dayjs(startDate);
  const end = dayjs(endDate);

  if (!start.isValid()) {
    return {
      valid: false,
      message: `${fieldName}の開始日が無効です`,
    };
  }

  if (!end.isValid()) {
    return {
      valid: false,
      message: `${fieldName}の終了日が無効です`,
    };
  }

  if (start.isAfter(end)) {
    return {
      valid: false,
      message: `${fieldName}の開始日は終了日より前である必要があります`,
    };
  }

  return { valid: true };
};

/**
 * Validate date is not in the past
 */
export const validateFutureDate = (date: Dayjs | string, fieldName = '日付'): ValidationResult => {
  const checkDate = dayjs(date);
  const today = dayjs().startOf('day');

  if (!checkDate.isValid()) {
    return {
      valid: false,
      message: `${fieldName}が無効です`,
    };
  }

  if (checkDate.isBefore(today)) {
    return {
      valid: false,
      message: `${fieldName}は今日以降の日付を指定してください`,
    };
  }

  return { valid: true };
};

/**
 * Validate work application data
 */
export const validateWorkApplication = (data: any): ValidationResult => {
  // Required fields
  const requiredFields = [
    { field: 'application_date', name: '申請日' },
    { field: 'applicant_company', name: '申請会社' },
    { field: 'applicant_name', name: '申請者' },
    { field: 'phone_number', name: '電話番号' },
    { field: 'work_type', name: '作業種別' },
    { field: 'work_name', name: '作業名' },
    { field: 'work_target', name: '作業対象' },
    { field: 'work_schedule_start', name: '作業予定開始時間' },
    { field: 'work_schedule_end', name: '作業予定終了時間' },
    { field: 'work_location', name: '作業場所' },
    { field: 'workers', name: '作業者' },
    { field: 'work_supervisor', name: '作業責任者' },
    { field: 'work_content', name: '作業内容' },
    { field: 'contact_person', name: '担当者' },
    { field: 'contact_phone', name: '担当者連絡先' },
  ];

  // Check required fields
  for (const { field, name } of requiredFields) {
    const result = validateRequired(data[field], name);
    if (!result.valid) {
      return result;
    }
  }

  // Validate phone numbers
  const phoneResult = validatePhoneNumber(data.phone_number);
  if (!phoneResult.valid) {
    return phoneResult;
  }

  const contactPhoneResult = validatePhoneNumber(data.contact_phone);
  if (!contactPhoneResult.valid) {
    return { valid: false, message: `担当者連絡先: ${contactPhoneResult.message}` };
  }

  // Validate date range
  const dateRangeResult = validateDateRange(
    data.work_schedule_start,
    data.work_schedule_end,
    '作業予定時間'
  );
  if (!dateRangeResult.valid) {
    return dateRangeResult;
  }

  return { valid: true };
};

/**
 * Validate construction application data
 */
export const validateConstructionApplication = (data: any): ValidationResult => {
  // Required fields
  const requiredFields = [
    { field: 'application_date', name: '申請日' },
    { field: 'applicant_company', name: '申請会社' },
    { field: 'applicant_name', name: '申請者' },
    { field: 'phone_number', name: '電話番号' },
    { field: 'project_number', name: '工事番号' },
    { field: 'work_content', name: '工事内容' },
    { field: 'work_schedule_start', name: '工事開始日' },
    { field: 'work_schedule_end', name: '工事終了日' },
    { field: 'work_supervisor', name: '作業責任者' },
    { field: 'contact_phone', name: '責任者連絡先' },
    { field: 'contact_person', name: '担当者' },
  ];

  // Check required fields
  for (const { field, name } of requiredFields) {
    const result = validateRequired(data[field], name);
    if (!result.valid) {
      return result;
    }
  }

  // Validate phone numbers
  const phoneResult = validatePhoneNumber(data.phone_number);
  if (!phoneResult.valid) {
    return phoneResult;
  }

  const contactPhoneResult = validatePhoneNumber(data.contact_phone);
  if (!contactPhoneResult.valid) {
    return { valid: false, message: `責任者連絡先: ${contactPhoneResult.message}` };
  }

  // Validate date range
  const dateRangeResult = validateDateRange(
    data.work_schedule_start,
    data.work_schedule_end,
    '工事期間'
  );
  if (!dateRangeResult.valid) {
    return dateRangeResult;
  }

  return { valid: true };
};

/**
 * Validate comment/reason text
 */
export const validateComment = (
  comment: string,
  required: boolean = false,
  minLength: number = 0,
  maxLength: number = 1000
): ValidationResult => {
  if (required && (!comment || comment.trim() === '')) {
    return {
      valid: false,
      message: 'コメントを入力してください',
    };
  }

  if (comment && comment.length < minLength) {
    return {
      valid: false,
      message: `コメントは${minLength}文字以上で入力してください`,
    };
  }

  if (comment && comment.length > maxLength) {
    return {
      valid: false,
      message: `コメントは${maxLength}文字以内で入力してください`,
    };
  }

  return { valid: true };
};

export default {
  validateRequired,
  validatePhoneNumber,
  validateDateRange,
  validateFutureDate,
  validateWorkApplication,
  validateConstructionApplication,
  validateComment,
};
