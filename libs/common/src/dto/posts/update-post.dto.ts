import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdatePostDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  title?: string;

  @IsOptional()
  @IsString()
  content?: string | null;
}

export type UpdatePostPayload = {
  id: string;
  dto: UpdatePostDto;
};
