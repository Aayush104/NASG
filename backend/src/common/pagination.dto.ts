import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

const toNumber = ({ value }: { value: unknown }) => value === undefined ? undefined : Number(value);

export class PaginationQueryDto {
  @IsOptional()
  @Transform(toNumber)
  @IsInt()
  @Min(1)
  pageNumber = 1;

  @IsOptional()
  @Transform(toNumber)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 10;

  @IsOptional()
  @IsString()
  searchTerm?: string;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortDirection: 'asc' | 'desc' = 'asc';

  @IsOptional()
  @IsString()
  statusFilter?: string;

  @IsOptional()
  @IsString()
  categoryFilter?: string;

  @IsOptional()
  @IsString()
  priorityFilter?: string;

  @IsOptional()
  @IsString()
  registrationFilter?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export function paginate<T>(items: T[], totalCount: number, query: PaginationQueryDto): PaginatedResult<T> {
  const totalPages = Math.ceil(totalCount / query.pageSize);
  return {
    items,
    totalCount,
    pageNumber: query.pageNumber,
    pageSize: query.pageSize,
    totalPages,
    hasPreviousPage: query.pageNumber > 1,
    hasNextPage: query.pageNumber < totalPages,
  };
}

export function paginationArgs(query: PaginationQueryDto): { skip: number; take: number } {
  return { skip: (query.pageNumber - 1) * query.pageSize, take: query.pageSize };
}
