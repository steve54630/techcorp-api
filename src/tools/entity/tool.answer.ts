import { ApiProperty } from '@nestjs/swagger';
import { ToolsFilterDto } from '../dto/tools.find.dto';
import { Tool } from './tools.entity';

export class IToolAnswer {

  @ApiProperty({type: [Tool]})
  data: Tool[];

  @ApiProperty({type: Number})
  total: number;

  @ApiProperty({type: Number})
  filtered: number;

  @ApiProperty({type: ToolsFilterDto})
  filters_applied: ToolsFilterDto;
}
