import { ApiProperty } from '@nestjs/swagger';
import { Type } from "class-transformer";
import { IsNumber, IsOptional, Min } from "class-validator";

export class LowUsageToolsDto {

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @Min(0, { message: 'Must be positive integer between 1 and 100' })
    max_users? : number

}

class LowUsageToolData {
  @ApiProperty({ example: 23 })
  id: number;

  @ApiProperty({ example: "Specialized Analytics" })
  name: string;

  @ApiProperty({ example: "89.99" })
  monthly_cost: string;

  @ApiProperty({ example: 2 })
  active_users_count: number;

  @ApiProperty({ example: "45.00" })
  cost_per_user: string;

  @ApiProperty({ example: "Marketing" })
  department: string;

  @ApiProperty({ example: "SmallVendor" })
  vendor: string;

  @ApiProperty({ example: "high", enum: ['low', 'medium', 'high'] })
  warning_level: string;

  @ApiProperty({ example: "Consider canceling or downgrading" })
  potential_action: string;
}

export class LowUsageToolsResponseDto {
  @ApiProperty({ type: [LowUsageToolData], description: "Liste des outils sous-utilisés" })
  data: LowUsageToolData[];

  @ApiProperty({
    description: "Analyse des économies potentielles sur les outils sous-utilisés",
    example: {
      total_underutilized_tools: 5,
      potential_monthly_savings: "287.50",
      potential_annual_savings: "3450.00",
    },
  })
  savings_analysis: {
    total_underutilized_tools: number;
    potential_monthly_savings: string;
    potential_annual_savings: string;
  };
}