import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreatePostDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  title!: string;
  content?: string;
  @IsString()
  @IsNotEmpty()
  userId!: string;
}
