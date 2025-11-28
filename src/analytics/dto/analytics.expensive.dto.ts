import { ApiProperty } from '@nestjs/swagger';
import { Type } from "class-transformer";
import { IsInt, IsNumber, Min } from "class-validator";

class ExpensiveToolData {
  @ApiProperty({ example: 15 })
  id: number;

  @ApiProperty({ example: "Enterprise CRM" })
  name: string;

  @ApiProperty({ example: "199.99" })
  monthly_cost: string;

  @ApiProperty({ example: 12 })
  active_users_count: number;

  @ApiProperty({ example: "16.67" })
  cost_per_user: string;

  @ApiProperty({ example: "Sales" })
  department: string;

  @ApiProperty({ example: "BigCorp" })
  vendor: string;

  @ApiProperty({ example: "low", enum: ['excellent', 'good', 'average', 'low'] })
  efficiency_rating: string;
}

export class ExpensiveToolsDto {
    @IsNumber()
    @Type(() => Number)
    @IsInt({ message: 'Must be an integer' })
    @Min(1, { message: 'Must be positive integer between 1 and 100' })
    limit?: number;

    @IsNumber()
    @Type(() => Number)
    @Min(0)
    minCost?: number;
}



export class ExpensiveToolsResponseDto {
  @ApiProperty({ type: [ExpensiveToolData], description: "Liste des outils coûteux" })
  data: ExpensiveToolData[];

  @ApiProperty({
    description: "Analyse des économies potentielles",
    example: {
      total_tools_analyzed: 18,
      avg_cost_per_user_company: "12.45",
      potential_savings_identified: "345.50",
    },
  })
  analysis: {
    total_tools_analyzed: number;
    avg_cost_per_user_company: string;
    potential_savings_identified: string;
  };
}