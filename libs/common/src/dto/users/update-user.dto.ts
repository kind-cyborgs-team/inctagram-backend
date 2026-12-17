import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  login?: string;
}

export type UpdateUserPayload = {
  id: string;
  dto: UpdateUserDto;
};
