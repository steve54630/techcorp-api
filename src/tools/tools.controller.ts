import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query } from "@nestjs/common";
import { ApiOperation, ApiQuery, ApiResponse, ApiParam, ApiBody } from "@nestjs/swagger";
import { ToolsDto } from "./dto/tools.create.dto";
import { ToolsFilterDto } from "./dto/tools.find.dto";
import { UpdateToolsDto } from "./dto/tools.update.dto";
import { IToolAnswer } from "./entity/tool.answer";
import { Tool } from "./entity/tools.entity";
import { ToolsService } from "./tools.service";

/**
 * Controller for tools
 */
@Controller('api/tools')
export class ToolsController {
  constructor(private readonly toolsService: ToolsService) {}

  /**
   * Api endpoint to get all tools
   * @param filter filter for the search
   * @returns the tools filtered
   */
  @Get()
  @ApiOperation({ summary: 'Get all tools with optional filters' })
  @ApiQuery({ name: 'name', description: 'Tool name', required: false })
  @ApiQuery({ name: 'owner_department', description: 'Tool owner department', required: false })
  @ApiQuery({ name: 'category_id', description: 'Tool category ID', required: false })
  @ApiQuery({ name: 'status', description: 'Tool status', required: false })
  @ApiQuery({ name: 'min_cost', description: 'Minimum cost', required: false })
  @ApiQuery({ name: 'max_cost', description: 'Maximum cost', required: false })
  @ApiQuery({ name: 'order_by', description: 'Order by', required: false })
  @ApiQuery({ name: 'order_direction', description: 'Direction of order by', required: false })
  @ApiResponse({
    status: 200,
    description: 'Tools filtered',
    type: IToolAnswer,
  })
  findByFilter(@Query() filter: ToolsFilterDto) : Promise<IToolAnswer> {
    return this.toolsService.findByFilter(filter);
  }

  /**
   * Api endpoint to get one tool
   * @param id id of the tool
   * @returns the tool associated to the id
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get a tool by ID' })
  @ApiParam({ name: 'id', description: 'Tool ID', type: Number })
  @ApiResponse({ status: 200, description: 'Tool found', type: Tool })
  @ApiResponse({ status: 404, description: 'Tool not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.toolsService.findOne(id);
  }

  /**
   * Api endpoint to create a tool
   * @param toolsDto data to create the tool
   * @returns the tool created
   */
  @Post()
  @ApiOperation({ summary: 'Create a new tool' })
  @ApiBody({ type: ToolsDto })
  @ApiResponse({ status: 201, description: 'Tool created', type: Tool })
  @ApiResponse({ status: 400, description: 'Category not found' })
  @ApiResponse({ status: 400, description: 'DTO validation error' })
  @ApiResponse({ status: 409, description: 'Name already exists' })
  create(@Body() toolsDto: ToolsDto) {
    return this.toolsService.create(toolsDto);
  }

  /**
   * Api endpoint to update a tool
   * @param id the tool id to update
   * @param toolsDto the data to update
   * @returns the updated tool
   */
  @Put(':id')
  @ApiOperation({ summary: 'Update an existing tool' })
  @ApiParam({ name: 'id', description: 'Tool ID', type: Number })
  @ApiBody({ type: UpdateToolsDto })
  @ApiResponse({ status: 200, description: 'Tool updated', type: Tool })
  @ApiResponse({ status: 404, description: 'Tool not found' })
  @ApiResponse({ status: 400, description: 'Category not found' })
  @ApiResponse({ status: 400, description: 'DTO validation error' })
  @ApiResponse({ status: 409, description: 'Name already exists' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() toolsDto: UpdateToolsDto,
  ) {
    return this.toolsService.update(id, toolsDto);
  }
}
