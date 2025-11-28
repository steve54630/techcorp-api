import { ApiProperty } from '@nestjs/swagger';

class VendorSummaryData {
  @ApiProperty({ example: 'Google' })
  vendor: string;

  @ApiProperty({ example: 4 })
  tools_count: number;

  @ApiProperty({ example: '234.50' })
  total_monthly_cost: string;

  @ApiProperty({ example: 67 })
  total_users: number;

  @ApiProperty({ example: 'Engineering,Sales,Marketing' })
  departments: string;

  @ApiProperty({ example: '3.50' })
  average_cost_per_user: string;

  @ApiProperty({
    example: 'excellent',
    enum: ['excellent', 'good', 'average', 'poor'],
  })
  vendor_efficiency: string;
}

export class VendorSummaryResponseDto {
  @ApiProperty({
    type: [VendorSummaryData],
    description: 'Liste des fournisseurs et de leurs métriques de coût',
  })
  data: VendorSummaryData[];

  @ApiProperty({
    description: 'Insights sur les fournisseurs extrêmes et la consolidation',
    example: {
      most_expensive_vendor: 'BigCorp',
      most_efficient_vendor: 'Google',
      single_tool_vendors: 8,
    },
  })
  vendor_insights: {
    most_expensive_vendor: string;
    most_efficient_vendor: string;
    single_tool_vendors: number;
  };
}
