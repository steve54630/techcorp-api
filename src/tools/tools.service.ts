import { PrismaService } from '../../prisma/prisma.service';
import type { ToolsDto } from './dto/tools.create.dto';
import type { ToolsFilterDto } from './dto/tools.find.dto';
import type { UpdateToolsDto } from './dto/tools.update.dto';
import type { IToolAnswer } from './entity/tool.answer';
import type { Tool } from './entity/tools.entity';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../prisma/generated/client';

/**
 * Service for tools
 */
@Injectable()
export class ToolsService {
  constructor(private readonly prisma: PrismaService) {}


  /**
   * Get one tool
   * @param id of tool
   * @returns the tool
   * @throws NotFoundException if tool not found
   */
  async findOne(id: number): Promise<Tool> {
    const tool = await this.prisma.tools.findUniqueOrThrow({
      where: {
        id: id,
      },
      include: {
        categories: true,
        user_tool_access: true,
      },
    });

    return {
      ...tool,
      monthly_cost: tool.monthly_cost.toNumber(),
      total_monthly_cost: tool.monthly_cost
        .mul(tool.active_users_count)
        .toNumber(),
      category: tool.categories.name,
    };
  }

  /**
   * Find tools by filter
   * @param filter the filter
   * @returns tools filtered
   */
  async findByFilter(filter: ToolsFilterDto): Promise<IToolAnswer> {
    const where: Prisma.toolsWhereInput = {
      name: { contains: filter.name ?? '', mode: 'insensitive' },
      owner_department: filter.owner_department ?? undefined,
      status: filter.status ?? undefined,
      monthly_cost: {
        gte: filter.min_cost ?? 0,
        lte: filter.max_cost ?? Number.MAX_SAFE_INTEGER,
      },
      categories: {
        name: { contains: filter.category ?? '', mode: 'insensitive' },
      },
    };

    const tools = await this.prisma.tools.findMany({
      where,
      orderBy: {
        [filter.order_by ?? 'name']: filter.order_direction ?? 'asc',
      },
      include: {
        categories: true,
      },
    });

    return {
      data: tools.map((tool) => ({
        ...tool,
        monthly_cost: tool.monthly_cost.toNumber(),
        total_monthly_cost: tool.monthly_cost
          .mul(tool.active_users_count)
          .toNumber(),
        category: tool.categories.name,
      })),
      total: await this.prisma.tools.count(),
      filtered: tools.length,
      filters_applied: filter,
    };
  }

  private async verifyTool(category_id?: number, name?: string, id?: number) {
    const category = await this.prisma.categories.findUnique({
      where: {
        id: category_id,
      },
    });

    if (!category) {
      throw new NotFoundException(
        `Category not found`,
        `Category with ID ${category_id} not found`,
      );
    }

    const toolVerify = await this.prisma.tools.findFirst({
      where: {
        name: name,
        id: {
          not: id,
        },
      },
    });

    if (toolVerify) {
      throw new ConflictException(
        `Tool already exists`,
        `Tool with name ${name} already exists`,
      );
    }
  }

  /**
   * Add a tool to the database
   * @param toolsDto the data to add
   * @returns the tool
   */
  async create(toolsDto: ToolsDto): Promise<Tool> {
    
    await this.verifyTool(toolsDto.category_id, toolsDto.name);

    const tool = await this.prisma.tools.create({
      data: toolsDto,
      include: {
        categories: true,
      },
    });

    return {
      ...tool,
      monthly_cost: tool.monthly_cost.toNumber(),
      category: tool.categories.name,
    };
  }

  /**
   * Update a tool in the database
   * @param id id of the tool to update
   * @param toolsDto the data to update
   * @returns the updated tool
   */
  async update(id: number, toolsDto: UpdateToolsDto): Promise<Tool> {

    await this.verifyTool(toolsDto.category_id ?? undefined, toolsDto.name ?? undefined, id);
    
    const tool = await this.prisma.tools.update({
      where: {
        id: id,
      },
      data: {
        ...toolsDto,
        updated_at: new Date(),
      },
      include: {
        categories: true,
      },
    });

    return {
      ...tool,
      monthly_cost: tool.monthly_cost.toNumber(),
      category: tool.categories.name,
    };
  }
}
