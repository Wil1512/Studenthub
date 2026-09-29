import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';

export enum ContentStatus {
  DRAFT = 'DRAFT',
  REVIEW = 'REVIEW',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum ContentVisibility {
  PRIVATE = 'PRIVATE',
  MEMBERS = 'MEMBERS',
  UNLISTED_QR = 'UNLISTED_QR',
  PUBLIC = 'PUBLIC',
}

export class CreateContentDto {
  @IsString({ message: 'Le titre doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'Le titre est obligatoire.' })
  title: string;

  @IsString({ message: 'Le slug doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'Le slug est obligatoire.' })
  slug: string;

  @IsString({ message: 'Le résumé doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'Le résumé est obligatoire.' })
  summary: string;

  @IsString({ message: 'Le corps du contenu doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'Le corps du contenu est obligatoire.' })
  body: string;

  @IsEnum(ContentStatus, { message: 'Le statut est invalide.' })
  @IsOptional()
  status?: ContentStatus = ContentStatus.DRAFT;

  @IsEnum(ContentVisibility, { message: 'La visibilité est invalide.' })
  @IsOptional()
  visibility?: ContentVisibility = ContentVisibility.PRIVATE;

  @IsString({ message: 'La catégorie doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'La catégorie est obligatoire.' })
  category: string;
}