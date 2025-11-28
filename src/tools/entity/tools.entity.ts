import { ApiProperty } from "@nestjs/swagger";
import { department_type, tool_status_type } from "prisma/generated/client";

/**
 * Entity for tools
 */
export class Tool {

    @ApiProperty({example: 1})
    id: number;

    @ApiProperty({example: "Notion"})
    name: string;

    @ApiProperty({example: "All in-one workspace", required: false})
    description?: string | null;
   
    @ApiProperty({example: "Notion"})
    vendor?: string | null;

    @ApiProperty({example: "Productivity"})
    category: string;

    @ApiProperty({example: 100})
    monthly_cost: number;

    @ApiProperty({example: "Engineering"})
    owner_department: department_type;

    @ApiProperty({example: "active"})
    status?: tool_status_type | null;

    @ApiProperty({example: 2})
    active_user_count?: number;

    @ApiProperty({example: 200})
    total_monthly_cost?: number;

    @ApiProperty({example: "https://www.notion.so/", required: false})
    website_url: string | null;

    @ApiProperty({example: "2022-01-01T00:00:00.000Z", required: false})
    created_at: Date | null;

    @ApiProperty({example: "2022-01-01T00:00:00.000Z", required: false})
    updated_at?: Date | null;
}
