import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class AskDto {
  @IsString({ message: 'La question doit être du texte.' })
  @IsNotEmpty({ message: 'La question est obligatoire.' })
  @MaxLength(500, { message: 'La question est trop longue (500 caractères maximum).' })
  question: string;
}
