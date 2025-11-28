import { Controller, Get, Query, UseFilters } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { DepartmentAnalyticsDto, DepartmentCostsResponseDto } from './dto/analytics.departement.dto';
import { ExpensiveToolsDto as ExpensiveToolsFilterDto, ExpensiveToolsResponseDto } from './dto/analytics.expensive.dto';
import { LowUsageToolsDto as LowUsageToolsFilterDto, LowUsageToolsResponseDto } from './dto/analytics.lowusage.dto';
import { AnalyticsExceptionFilter } from './analytics.exception';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ToolsByCategoryResponseDto } from './dto/analytics.category.dto';
import { VendorSummaryResponseDto } from './dto/analytics.vendor.dto';

@Controller('api/analytics')
@ApiTags('Analytics')
@UseFilters(AnalyticsExceptionFilter)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('department-costs')
  @ApiOperation({
    summary: "Répartition des coûts par département",
    description: "Fournit le détail des coûts et l'utilisation par département, y compris le département le plus coûteux."
  })
  @ApiQuery({ name: 'sort_by', required: false, enum: ['total_cost_raw', 'tools_count', 'total_users'], description: "Champ pour trier les départements" })
  @ApiQuery({ name: 'order', required: false, enum: ['asc', 'desc'], description: "Ordre de tri (ascendant ou descendant)" })
  @ApiResponse({ status: 200, description: 'Données analytiques par département', type: DepartmentCostsResponseDto })
  getCostbyDepartment(@Query() query : DepartmentAnalyticsDto) {
    return this.analyticsService.getCostbyDepartment(query);
  }

  @Get('expensive-tools')
  @ApiOperation({
    summary: "Top des outils coûteux et inefficaces",
    description: "Liste des outils triés par coût décroissant. Analyse leur efficacité par rapport à la moyenne entreprise pour identifier les économies potentielles."
  })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: "Nombre maximum d'outils à retourner (défaut: 100)" })
  @ApiQuery({ name: 'minCost', required: false, type: Number, description: "Coût mensuel minimum pour inclure un outil dans l'analyse (défaut: 0)" })
  @ApiResponse({ status: 200, description: 'Liste des outils coûteux avec analyse d\'efficacité.', type: ExpensiveToolsResponseDto })
  getExpensiveTools(@Query() query : ExpensiveToolsFilterDto) {
    return this.analyticsService.getExpensiveTools(query);
  }

  @Get('tools-by-category')
  @ApiOperation({
    summary: "Répartition des outils et des coûts par catégorie technique",
    description: "Analyse globale des dépenses et de l'efficacité par catégorie (e.g., Development, Communication)."
  })
  @ApiResponse({ status: 200, description: 'Données analytiques par catégorie avec insights sur les extrêmes.', type: ToolsByCategoryResponseDto })
  getToolsByCategory() {
    return this.analyticsService.getToolsByCategory();
  }

  @Get('low-usage-tools')
  @Get('low-usage-tools')
  @ApiOperation({
    summary: "Outils sous-utilisés et potentiel d'économies",
    description: "Identifie les outils avec un nombre d'utilisateurs actifs inférieur au seuil, classés par niveau d'alerte de coût par utilisateur."
  })
  @ApiQuery({ name: 'max_users', required: false, type: Number, description: "Seuil maximum d'utilisateurs actifs pour qu'un outil soit considéré sous-utilisé (défaut: 5)" })
  @ApiResponse({ status: 200, description: 'Liste des outils sous-utilisés avec alerte et analyse d\'économie.', type: LowUsageToolsResponseDto })
  getLowUsageTools(@Query() query : LowUsageToolsFilterDto) {
    return this.analyticsService.getLowUsageTools(query);
  }

  @Get('vendor-summary')
  @ApiOperation({
    summary: "Analyse des dépenses et de l'efficacité par fournisseur (Vendor)",
    description: "Fournit des insights sur les dépenses totales, l'efficacité moyenne et les opportunités de consolidation par fournisseur."
  })
  @ApiResponse({ status: 200, description: 'Résumé des données par fournisseur.', type: VendorSummaryResponseDto })
  getVendorSummary() {
    return this.analyticsService.getVendorSummary();
  }
}
