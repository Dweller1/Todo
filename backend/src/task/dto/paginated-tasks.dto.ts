import { IsOptional, IsNumber, Min, Max, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { Task } from '../../task.entity';

export class PaginatedTasksDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 5;

  @IsOptional()
  @IsString()
  search?: string;
}

export class PaginatedTasksResponseDto {
  data: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
