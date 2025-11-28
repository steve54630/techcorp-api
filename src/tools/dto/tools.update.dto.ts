import { PartialType } from "@nestjs/mapped-types";
import { ToolsDto } from "./tools.create.dto";
import { IsEnum, IsOptional } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { tool_status_type } from "prisma/generated/client";

export class UpdateToolsDto extends PartialType(ToolsDto) {

    @ApiProperty({ example: 'active' })
    @IsOptional()
    @IsEnum(tool_status_type)
    status: tool_status_type
}