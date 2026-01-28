import { SelectQueryBuilder, ObjectLiteral, Brackets } from 'typeorm';
import { logger } from './logger';

/**
 * Search and Filter Utilities
 * 
 * Features:
 * - Build dynamic TypeORM queries with filters
 * - Support for text search, exact match, range, and boolean filters
 * - Performance monitoring (queries should complete in <3s)
 * - Sortable fields
 * - Response time tracking
 */

export interface SearchFilter {
  field: string;
  operator: 'eq' | 'like' | 'in' | 'gt' | 'gte' | 'lt' | 'lte' | 'between' | 'isNull';
  value?: any;
  values?: any[];
}

export interface SearchOptions {
  filters?: SearchFilter[];
  search?: string;
  searchFields?: string[];
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  alias?: string;
}

/**
 * Apply search filters to a TypeORM query
 * 
 * @param query - TypeORM SelectQueryBuilder
 * @param options - Search and filter options
 * @returns Modified query builder
 */
export const applySearchFilters = <Entity extends ObjectLiteral>(
  query: SelectQueryBuilder<Entity>,
  options: SearchOptions
): SelectQueryBuilder<Entity> => {
  const alias = options.alias || query.alias;
  
  // Apply text search on multiple fields
  if (options.search && options.searchFields && options.searchFields.length > 0) {
    query.andWhere(
      new Brackets((qb) => {
        options.searchFields!.forEach((field, index) => {
          const paramKey = `search_${index}`;
          if (index === 0) {
            qb.where(`${alias}.${field} ILIKE :${paramKey}`, {
              [paramKey]: `%${options.search}%`,
            });
          } else {
            qb.orWhere(`${alias}.${field} ILIKE :${paramKey}`, {
              [paramKey]: `%${options.search}%`,
            });
          }
        });
      })
    );
  }
  
  // Apply individual filters
  if (options.filters && options.filters.length > 0) {
    options.filters.forEach((filter, index) => {
      const paramKey = `filter_${index}`;
      
      switch (filter.operator) {
        case 'eq':
          query.andWhere(`${alias}.${filter.field} = :${paramKey}`, {
            [paramKey]: filter.value,
          });
          break;
        case 'like':
          query.andWhere(`${alias}.${filter.field} ILIKE :${paramKey}`, {
            [paramKey]: `%${filter.value}%`,
          });
          break;
        case 'in':
          query.andWhere(`${alias}.${filter.field} IN (:...${paramKey})`, {
            [paramKey]: filter.values || [filter.value],
          });
          break;
        case 'gt':
          query.andWhere(`${alias}.${filter.field} > :${paramKey}`, {
            [paramKey]: filter.value,
          });
          break;
        case 'gte':
          query.andWhere(`${alias}.${filter.field} >= :${paramKey}`, {
            [paramKey]: filter.value,
          });
          break;
        case 'lt':
          query.andWhere(`${alias}.${filter.field} < :${paramKey}`, {
            [paramKey]: filter.value,
          });
          break;
        case 'lte':
          query.andWhere(`${alias}.${filter.field} <= :${paramKey}`, {
            [paramKey]: filter.value,
          });
          break;
        case 'between':
          query.andWhere(`${alias}.${filter.field} BETWEEN :${paramKey}_from AND :${paramKey}_to`, {
            [`${paramKey}_from`]: filter.values?.[0] || filter.value,
            [`${paramKey}_to`]: filter.values?.[1],
          });
          break;
        case 'isNull':
          if (filter.value) {
            query.andWhere(`${alias}.${filter.field} IS NULL`);
          } else {
            query.andWhere(`${alias}.${filter.field} IS NOT NULL`);
          }
          break;
      }
    });
  }
  
  // Apply sorting
  if (options.sortBy) {
    query.orderBy(`${alias}.${options.sortBy}`, options.sortOrder || 'ASC');
  }
  
  return query;
};

/**
 * Execute search query with performance monitoring
 * 
 * @param query - TypeORM SelectQueryBuilder
 * @param label - Query label for logging
 * @returns Query result
 */
export const executeSearchQuery = async <Entity extends ObjectLiteral>(
  query: SelectQueryBuilder<Entity>,
  label: string = 'Search Query'
): Promise<Entity[]> => {
  const startTime = Date.now();
  
  try {
    const result = await query.getMany();
    const duration = Date.now() - startTime;
    
    // Log slow queries
    if (duration > 3000) {
      logger.warn(`${label} exceeded 3s threshold`, {
        duration: `${duration}ms`,
        query: query.getQuery(),
      });
    } else {
      logger.debug(`${label} completed`, {
        duration: `${duration}ms`,
        resultCount: result.length,
      });
    }
    
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error(`${label} failed`, {
      duration: `${duration}ms`,
      error: error instanceof Error ? error.message : String(error),
      query: query.getQuery(),
    });
    throw error;
  }
};

/**
 * Execute paginated search query with performance monitoring
 * 
 * @param query - TypeORM SelectQueryBuilder
 * @param skip - Number of records to skip
 * @param take - Number of records to take
 * @param label - Query label for logging
 * @returns Paginated query result with total count
 */
export const executePaginatedSearch = async <Entity extends ObjectLiteral>(
  query: SelectQueryBuilder<Entity>,
  skip: number,
  take: number,
  label: string = 'Paginated Search'
): Promise<[Entity[], number]> => {
  const startTime = Date.now();
  
  try {
    const result = await query.skip(skip).take(take).getManyAndCount();
    const duration = Date.now() - startTime;
    
    // Log slow queries
    if (duration > 3000) {
      logger.warn(`${label} exceeded 3s threshold`, {
        duration: `${duration}ms`,
        skip,
        take,
      });
    } else {
      logger.debug(`${label} completed`, {
        duration: `${duration}ms`,
        resultCount: result[1],
      });
    }
    
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error(`${label} failed`, {
      duration: `${duration}ms`,
      skip,
      take,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
};

export default {
  applySearchFilters,
  executeSearchQuery,
  executePaginatedSearch,
};
