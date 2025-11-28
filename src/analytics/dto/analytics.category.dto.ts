import { ApiProperty } from '@nestjs/swagger';

class CategoryData {
  @ApiProperty({ example: "Development" })
  category_name: string;

  @ApiProperty({ example: 8 })
  tools_count: number;

  @ApiProperty({ example: "650.00" })
  total_cost: string;

  @ApiProperty({ example: 67 })
  total_users: number;

  @ApiProperty({ example: "26.5" })
  percentage_of_budget: string;

  @ApiProperty({ example: "9.70" })
  average_cost_per_user: string;
}

export class ToolsByCategoryResponseDto {
  @ApiProperty({ type: [CategoryData], description: "Liste des catégories et de leurs métriques de coût" })
  data: CategoryData[];

  @ApiProperty({
    description: "Insights sur les catégories extrêmes",
    example: {
      most_expensive_category: "Development",
      most_efficient_category: "Communication",
    },
  })
  insights: {
    most_expensive_category: string;
    most_efficient_category: string;
  };
}