import { IsOptional, IsEnum, IsString, IsNumber, Min, Max, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { department_type, tool_status_type } from 'prisma/generated/client';

const ALLOWED_ORDER_BY_FIELDS = ['name', 'monthly_cost', 'created_at'];

export class ToolsFilterDto {

  @ApiProperty({ example: 'Confluence' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'Engineering' })
  @IsOptional()
  @IsEnum(department_type)
  owner_department?: department_type;

  @ApiProperty({ example: 'Development' })
  @IsOptional()
  @IsNumber()
  @IsString()
  category?: string;

  @ApiProperty({ example: 'active' })
  @IsOptional()
  @IsEnum(tool_status_type)
  status?: tool_status_type;

  @ApiProperty({ example: 2 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  min_cost?: number;

  @ApiProperty({ example: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  max_cost?: number;

  @IsOptional()
  @IsString()
  @IsIn(ALLOWED_ORDER_BY_FIELDS, { message: `order_by must be one of ${ALLOWED_ORDER_BY_FIELDS.join(', ')}` })
  order_by?: string;

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'], { message: `order must be 'asc' or 'desc'` })
  order_direction?: string;
}
