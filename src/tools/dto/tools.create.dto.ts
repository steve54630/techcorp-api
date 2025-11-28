import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsString, IsUrl, Length, MaxLength, Min } from 'class-validator';
import { department_type } from 'prisma/generated/client';

export class ToolsDto {

  @ApiProperty({ example: 'Confluence' })
  @IsNotEmpty()
  @IsString()
  @Length(2, 100, { message: 'Name is required and must be 2-100 characters' })
  name: string;

  @ApiProperty({ example: 'Team Collaboration and documentation', required: false })
  @IsNotEmpty()
  @Min(0, { message: 'Must be a positive number' })
  @IsNumber({ maxDecimalPlaces: 2 })
  monthly_cost: number;

  @ApiProperty({ example: 'https://confluence.atlassian.com/', required: false })
  @IsUrl( { }, { message: 'Must be a valid URL' })
  website_url: string;

  @ApiProperty({ example: 'Atlassian' })
  @IsEnum(department_type)
  owner_department: department_type;

  @ApiProperty({ example: 2 })
  @IsNotEmpty()
  category_id: number;

  @ApiProperty({ example: 'Atlassian' })
  @IsNotEmpty()
  @MaxLength(100)
  vendor: string;
}
