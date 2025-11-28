import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  DepartmentAnalyticsDto,
  DepartmentCostsResponseDto,
} from './dto/analytics.departement.dto';
import {
  ExpensiveToolsDto,
  ExpensiveToolsResponseDto,
} from './dto/analytics.expensive.dto';
import {
  LowUsageToolsDto,
  LowUsageToolsResponseDto,
} from './dto/analytics.lowusage.dto';
import { Prisma } from '../../prisma/generated/client';
import { ToolsByCategoryResponseDto } from './dto/analytics.category.dto';
import { VendorSummaryResponseDto } from './dto/analytics.vendor.dto';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Pas de données pour analytics
   */
  private async getNoData() {
    if (await this.prisma.tools.count()) return undefined;
    return {
      data: [],
      message: 'No analytics data available - ensure tools data exists',
      summary: { total_company_cost: 0 },
    };
  }

  /**
   * Coût Total de l'Entreprise : Somme de T.monthly_cost (qui est maintenant le coût total de la licence).
   */
  private async getTotalCompanyCost() {
    const totalCost = await this.prisma.$queryRaw<{ total: bigint }[]>`
    SELECT CAST(SUM(T.monthly_cost) AS DECIMAL(10, 2)) AS total
        FROM 
            "tools" AS T
        WHERE 
            T.status = 'active';`;

    if (totalCost.length === 0) {
    }

    return Number(totalCost[0]?.total) || 0;
  }

  /**
   * Coût Moyen par Utilisateur de l'Entreprise : (Somme des Coûts Totaux) / (Somme des Utilisateurs Actifs).
   */
  private async getAverageCostPerUserCompany(): Promise<number> {
    const rawResult = await this.prisma.$queryRaw<
      {
        total_cost: bigint;
        total_members: bigint;
      }[]
    >`
      SELECT 
          CAST(SUM(T.monthly_cost) AS DECIMAL(15, 2)) AS total_cost, 
          SUM(T.active_users_count) AS total_members
      FROM 
          "tools" AS T
      WHERE 
          T.status = 'active' 
          AND T.active_users_count > 0;
    `;

    const data = rawResult[0];
    const totalCost = Number(data?.total_cost) || 0;
    const totalMembers = Number(data?.total_members) || 0;

    return totalMembers === 0 ? 0 : totalCost / totalMembers;
  }

  /**
   * Endpoint 1: Coût par Département
   */
  async getCostbyDepartment(
    query?: DepartmentAnalyticsDto,
  ): Promise<DepartmentCostsResponseDto> {
    const totalCompanyCost = await this.getTotalCompanyCost();

    const sort_by = query?.sort_by || 'total_cost_raw';
    const order = query?.order || 'desc';

    const orderByClause = `ORDER BY ${sort_by} ${order}`;

    const data = await this.prisma.$queryRaw<any[]>`
    SELECT 
        T.owner_department AS department,
        CAST(SUM(T.monthly_cost) AS DECIMAL(10, 2)) AS total_cost_raw,
        COUNT(T.id) AS tools_count,
        SUM(T.active_users_count) AS total_users
    FROM 
        "tools" AS T
    WHERE 
        T.status = 'active'
    GROUP BY 
        T.owner_department
    ${Prisma.sql`${orderByClause}`}
    `;

    const processedData = data.map((d) => {
      const totalCost = Number(d.total_cost_raw) || 0;
      const toolsCount = Number(d.tools_count) || 0;
      const totalUsers = Number(d.total_users) || 0;

      const percentage =
        totalCompanyCost > 0 ? (totalCost / totalCompanyCost) * 100 : 0;

      const averageCost = toolsCount > 0 ? totalCost / toolsCount || 0 : 0;

      return {
        department: d.department,
        tools_count: toolsCount,
        total_cost: totalCost.toFixed(2),
        total_users: totalUsers,
        average_cost_per_tool: averageCost.toFixed(2),
        cost_percentage: percentage.toFixed(1),
      };
    });

    const mostExpensive = this.getExtremeInsight(
      processedData,
      'total_cost',
      false,
      'department',
    );

    return {
      data: processedData,
      summary: {
        total_company_cost: totalCompanyCost.toFixed(2),
        departments_count: processedData.length,
        most_expensive_department: mostExpensive.department,
      },
    };
  }

  /**
   * Endpoint 2: Top Outils Coûteux
   */
  async getExpensiveTools(
    query?: ExpensiveToolsDto,
  ): Promise<ExpensiveToolsResponseDto> {
    const limit = query?.limit || 100;
    const minCost = query?.minCost || 0;
    const avgCostbyUser = (await this.getAverageCostPerUserCompany()) || 0;

    const data = await this.prisma.$queryRaw<any[]>`
    SELECT 
        T.id,
        T.name,
        T.monthly_cost,
        T.active_users_count,
        T.owner_department AS department,
        T.vendor,
        (CASE WHEN T.active_users_count > 0 
              THEN T.monthly_cost / T.active_users_count
              ELSE 0 
        END) AS cost_per_user
    FROM 
        "tools" AS T
    WHERE 
        T.status = 'active' AND T.monthly_cost >= ${minCost}
        ${Prisma.sql` ORDER BY T.monthly_cost DESC LIMIT ${limit}`};`;

    const processedData = data.map((d) => {
      const costPerUser = Number(d.cost_per_user) || 0;
      let efficiency = 'low';
      const monthlyCost = Number(d.monthly_cost) || 0;

      if (avgCostbyUser > 0) {
        const ratio = costPerUser / avgCostbyUser;

        switch (true) {
          case ratio < 0.5:
            efficiency = 'excellent';
            break;
          case ratio <= 0.8:
            efficiency = 'good';
            break;
          case ratio <= 1.2:
            efficiency = 'average';
            break;
          default:
            efficiency = 'low';
        }
      }
      return {
        id: d.id,
        name: d.name,
        monthly_cost: monthlyCost.toFixed(2),
        active_users_count: Number(d.active_users_count),
        cost_per_user: costPerUser.toFixed(2),
        department: d.department,
        vendor: d.vendor,
        efficiency_rating: efficiency,
      };
    });

    const potentialSavings = processedData.reduce((acc, tool) => {
      if (tool.efficiency_rating === 'low') {
        const monthlyCost = Number(tool.monthly_cost);
        return acc + monthlyCost;
      }
      return acc;
    }, 0);

    return {
      data: processedData,
      analysis: {
        total_tools_analyzed: processedData.length,
        avg_cost_per_user_company: avgCostbyUser.toFixed(2),
        potential_savings_identified: potentialSavings.toFixed(2),
      },
    };
  }

  /**
   * Endpoint 3: Coût par Catégorie
   */
  async getToolsByCategory(): Promise<ToolsByCategoryResponseDto> {
    const totalCompanyCost = await this.getTotalCompanyCost();

    const data = await this.prisma.$queryRaw<any[]>`
        SELECT
            C.name AS category_name,
            COUNT(T.id) AS tools_count,
            CAST(SUM(T.monthly_cost) AS DECIMAL(10, 2)) AS total_cost_raw,
            SUM(T.active_users_count) AS total_users,
            CAST(SUM(T.monthly_cost) / NULLIF(SUM(T.active_users_count), 0)AS DECIMAL(10, 2)) AS average_cost_per_user_raw
        FROM
            "tools" AS T
            JOIN "Categories" AS C ON T.category_id = C.id
        WHERE
            T.status = 'active'
        GROUP BY
            C.name
    `;

    const processedData = data.map((d) => {
      const totalCost = Number(d.total_cost_raw);
      const totalUsers = Number(d.total_users);

      const avgCostPerUser = Number(d.average_cost_per_user_raw) || 0;

      const budgetPercentage =
        totalCompanyCost > 0 ? (totalCost / totalCompanyCost) * 100 : 0;

      return {
        category_name: d.category_name,
        tools_count: Number(d.tools_count),
        total_cost: totalCost.toFixed(2),
        total_users: totalUsers,
        percentage_of_budget: budgetPercentage.toFixed(1),
        average_cost_per_user: avgCostPerUser.toFixed(2),
      };
    });

    const mostExpensiveCategory = this.getExtremeInsight(
      processedData,
      'total_cost',
      false, // MAX
      'category_name',
    );

    const mostEfficientCategory = this.getExtremeInsight(
      processedData.filter((d) => Number(d.average_cost_per_user) > 0),
      'average_cost_per_user',
      true, // MIN
      'category_name',
    );

    return {
      data: processedData,
      insights: {
        most_expensive_category: mostExpensiveCategory.category_name,
        most_efficient_category: mostEfficientCategory.category_name,
      },
    };
  }

  /**
   * Endpoint 4: Outils Sous-utilisés
   */
  async getLowUsageTools(
    query?: LowUsageToolsDto,
  ): Promise<LowUsageToolsResponseDto> {
    const maxUsers = query?.max_users || 5;

    const data = await this.prisma.$queryRaw<any[]>`
      SELECT
        T.id,
        T.name,
        T.monthly_cost,
        T.active_users_count,
        T.monthly_cost / NULLIF(T.active_users_count, 0) AS cost_per_user,
        T.owner_department AS department,
        T.vendor
      FROM
        "tools" AS T
      WHERE
        T.status = 'active'
        AND T.active_users_count < ${maxUsers}
        AND T.monthly_cost > 0
      ORDER BY
        T.active_users_count DESC
    `;

    const processedData = data.map((d) => {
      const costPerUser = Number(d.cost_per_user) || 0;
      const monthly_cost = Number(d.monthly_cost) || 0;
      const activeUsersCount = Number(d.active_users_count) || 0;

      let warningLevel = '';
      let potentialAction = '';

      switch (true) {
        case costPerUser > 50 || costPerUser === 0:
          warningLevel = 'high';
          potentialAction = 'Consider canceling or downgrading';
          break;
        case 20 > costPerUser && costPerUser <= 50:
          warningLevel = 'medium';
          potentialAction = 'Review usage and consider optimization';
          break;
        default:
          warningLevel = 'low';
          potentialAction = 'Monitor usage trends';
          break;
      }

      return {
        id: d.id,
        name: d.name,
        monthly_cost: monthly_cost.toFixed(2),
        active_users_count: activeUsersCount,
        cost_per_user: costPerUser.toFixed(2),
        department: d.department,
        vendor: d.vendor,
        warning_level: warningLevel,
        potential_action: potentialAction,
      };
    });

    const potentialMonthlySavings = processedData.reduce((acc, tool) => {
      if (tool.warning_level === 'high' || tool.warning_level === 'medium') {
        const monthlyCost = Number(tool.monthly_cost);
        return acc + monthlyCost;
      }
      return acc;
    }, 0);

    const underUsedTools = processedData.filter(
      (tool) => tool.active_users_count < maxUsers,
    );

    return {
      data: processedData,
      savings_analysis: {
        total_underutilized_tools: underUsedTools.length,
        potential_monthly_savings: potentialMonthlySavings.toFixed(2),
        potential_annual_savings: (potentialMonthlySavings * 12).toFixed(2),
      },
    };
  }

  /**
   * Endpoint 5: Résumé par Fournisseur
   */
  async getVendorSummary(): Promise<VendorSummaryResponseDto> {
    const data = await this.prisma.$queryRaw<any[]>`
      SELECT
        T.vendor,
        COUNT(T.id) AS tools_count,
        CAST(SUM(T.monthly_cost) AS DECIMAL(10, 2)) AS total_monthly_cost,
        SUM(T.active_users_count) AS total_users,
        STRING_AGG(DISTINCT T.owner_department::TEXT, ',' ORDER BY T.owner_department::TEXT ASC) AS departments, 
        CAST(SUM(T.monthly_cost)/NULLIF(SUM(T.active_users_count), 0) AS DECIMAL(10, 2)) AS average_cost_per_user_raw
      FROM
        "tools" AS T
      WHERE
        T.status = 'active'
      GROUP BY
        T.vendor
      ORDER BY
        total_monthly_cost DESC;
    `;

    const processedData = data.map((d) => {
      const totalMonthlyCost = Number(d.total_monthly_cost) || 0;
      const totalUsers = Number(d.total_users) || 0;
      const averageCostPerUserRaw = Number(d.average_cost_per_user_raw) || 0;

      let efficiency = '';

      switch (true) {
        case averageCostPerUserRaw < 5:
          efficiency = 'excellent';
          break;
        case averageCostPerUserRaw < 15:
          efficiency = 'good';
          break;
        case averageCostPerUserRaw < 25:
          efficiency = 'average';
          break;
        default:
          efficiency = 'poor';
          break;
      }

      return {
        vendor: d.vendor,
        tools_count: Number(d.tools_count),
        total_monthly_cost: totalMonthlyCost.toFixed(2),
        total_users: totalUsers,
        departments: d.departments,
        average_cost_per_user: averageCostPerUserRaw.toFixed(2),
        vendor_efficiency: efficiency,
      };
    });

    const vendorsWithUsers = processedData.filter(
      (vendor) => vendor.total_users > 0,
    );

    const mostEfficientVendor = this.getExtremeInsight(
      vendorsWithUsers,
      'average_cost_per_user',
      true,
      'vendor',
    );

    const singleToolVendor = processedData.reduce((acc, tool) => {
      if (tool.tools_count === 1) {
        return acc + 1;
      }
      return acc;
    }, 0);

    return {
      data: processedData,
      vendor_insights: {
        most_expensive_vendor: processedData[0].vendor,
        most_efficient_vendor: mostEfficientVendor.vendor,
        single_tool_vendors: singleToolVendor,
      },
    };
  }

  /**
   * Méthode utilitaire générique pour trouver le minimum ou le maximum
   * d'une métrique donnée dans un tableau, avec gestion des filtres et du tie-breaker.
   * * @param data - Tableau d'objets (e.g., processedData, vendorsWithUsers).
   * @param metricKey - Clé de la métrique à comparer (e.g., 'average_cost_per_user').
   * @param isMin - Boolean : true pour trouver le Minimum, false pour le Maximum.
   * @param tieBreakerKey - Clé pour désambiguïser en cas d'égalité (e.g., 'vendor' pour trier alphabétiquement).
   * @returns L'objet complet qui correspond au critère extrême.
   */
  private getExtremeInsight(
    data: any[],
    metricKey: string,
    isMin: boolean,
    tieBreakerKey: string,
  ): any {
    if (!data || data.length === 0) return null;

    const initialValue = isMin
      ? Number.MAX_SAFE_INTEGER
      : Number.MIN_SAFE_INTEGER;

    const initialAccumulator = {
      [metricKey]: initialValue.toFixed(2),
      [tieBreakerKey]: '',
    };

    return data.reduce((best, current) => {
      const currentMetric = Number(current[metricKey]);
      const bestMetric = Number(best[metricKey]);

      let isBetter = false;

      if (isMin) {
        isBetter = currentMetric < bestMetric;
      } else {
        isBetter = currentMetric > bestMetric;
      }

      if (isBetter) return current;

      if (currentMetric === bestMetric) {
        if (current[tieBreakerKey] < best[tieBreakerKey]) {
          return current;
        }
      }

      return best;
    }, initialAccumulator);
  }
}
