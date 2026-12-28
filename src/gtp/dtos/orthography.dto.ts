import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class OrthographyDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(5000)
    readonly prompt: string;

    @IsInt()
    @Min(50)
    @Max(4000)
    @IsOptional()
    readonly maxTokens?: number;
}
