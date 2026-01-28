/**
 * Pagination Utilities
 * 
 * Features:
 * - Standard pagination with configurable page size
 * - Available page sizes: 20 (default), 50, 100
 * - Skip/take calculation
 * - Pagination metadata in responses
 * - Type-safe pagination
 */

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// Valid page sizes
export const VALID_PAGE_SIZES = [20, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 20;

/**
 * Validate and normalize pagination parameters
 * 
 * @param page - Page number (1-indexed)
 * @param limit - Items per page
 * @returns Normalized pagination parameters
 */
export const normalizePaginationParams = (
  page?: number | string,
  limit?: number | string
): { page: number; limit: number } => {
  const pageNum = Math.max(1, parseInt(String(page || 1), 10) || 1);
  
  let limitNum = parseInt(String(limit || DEFAULT_PAGE_SIZE), 10) || DEFAULT_PAGE_SIZE;
  
  // Ensure limit is one of the valid page sizes
  if (!VALID_PAGE_SIZES.includes(limitNum as typeof VALID_PAGE_SIZES[number])) {
    limitNum = DEFAULT_PAGE_SIZE;
  }
  
  return { page: pageNum, limit: limitNum };
};

/**
 * Calculate skip value for database queries
 * 
 * @param page - Page number (1-indexed)
 * @param limit - Items per page
 * @returns Skip count for database query
 */
export const calculateSkip = (page: number, limit: number): number => {
  return (page - 1) * limit;
};

/**
 * Build pagination metadata
 * 
 * @param page - Current page number
 * @param limit - Items per page
 * @param total - Total items available
 * @returns Pagination metadata
 */
export const buildPaginationMeta = (
  page: number,
  limit: number,
  total: number
): PaginationMeta => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

/**
 * Build paginated response
 * 
 * @param data - Data items
 * @param page - Current page number
 * @param limit - Items per page
 * @param total - Total items available
 * @returns Paginated response with metadata
 */
export const buildPaginatedResponse = <T>(
  data: T[],
  page: number,
  limit: number,
  total: number
): PaginatedResponse<T> => {
  return {
    data,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Extract pagination from query params
 * 
 * @param query - Query parameters
 * @returns Normalized pagination parameters
 */
export const extractPaginationFromQuery = (query: Record<string, any>): PaginationParams => {
  const { page, limit } = normalizePaginationParams(query.page, query.limit);
  return { page, limit };
};

export default {
  VALID_PAGE_SIZES,
  DEFAULT_PAGE_SIZE,
  normalizePaginationParams,
  calculateSkip,
  buildPaginationMeta,
  buildPaginatedResponse,
  extractPaginationFromQuery,
};
