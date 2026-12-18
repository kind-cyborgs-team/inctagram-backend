import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreatePostDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  title!: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsUUID()
  userId!: string;
}
