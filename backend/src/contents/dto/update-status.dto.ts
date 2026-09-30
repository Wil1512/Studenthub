import { IsEnum, IsNotEmpty } from 'class-validator';
import { ContentStatus } from './create-content.dto.js';

export class UpdateStatusDto {
  @IsEnum(ContentStatus, { message: 'Le statut fourni est invalide.' })
  @IsNotEmpty({ message: 'Le statut est obligatoire.' })
  status: ContentStatus;
}