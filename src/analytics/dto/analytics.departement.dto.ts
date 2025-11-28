import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from "class-validator";

class DepartmentData {
  @ApiProperty({ description: "Nom du département", example: "Engineering" })
  department: string;

  @ApiProperty({ description: "Coût total mensuel du département", example: "890.50" })
  total_cost: string;

  @ApiProperty({ description: "Nombre d'outils actifs", example: 12 })
  tools_count: number;

  @ApiProperty({ description: "Total des utilisateurs actifs (non dédupliqué)", example: 45 })
  total_users: number;

  @ApiProperty({ description: "Coût moyen par outil dans ce département", example: "74.21" })
  average_cost_per_tool: string;

  @ApiProperty({ description: "Pourcentage du coût total de l'entreprise", example: "36.2" })
  cost_percentage: string;
}

export class DepartmentAnalyticsDto {

    @IsString()
    @IsOptional()
    @IsIn(["total_cost", "department"])
    sort_by? : string;

    @IsString()
    @IsOptional()
    @IsIn(["asc", "desc"], { message: "order must be asc or desc" })
    order? : string;
}



export class DepartmentCostsResponseDto {
  @ApiProperty({ type: [DepartmentData], description: "Liste des départements et de leurs métriques de coût" })
  data: DepartmentData[];

  @ApiProperty({
    description: "Résumé des métriques globales de l'entreprise",
    example: {
      total_company_cost: "2450.80",
      departments_count: 6,
      most_expensive_department: "Engineering",
    },
  })
  summary: {
    total_company_cost: string;
    departments_count: number;
    most_expensive_department: string;
  };
}