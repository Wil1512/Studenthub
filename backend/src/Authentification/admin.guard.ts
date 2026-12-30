import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

/**
 * Comme SupabaseAuthGuard, mais réservé aux ADMINISTRATEURS.
 * Le rôle doit être dans app_metadata (modifiable uniquement côté serveur) et NON dans user_metadata
 * (que l'étudiant peut modifier lui-même depuis le navigateur).
 */
@Injectable()
export class AdminGuard implements CanActivate {
  private supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers['authorization'];
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException("Token d'authentification manquant");
    }
    const token = authHeader.split(' ')[1];
    const { data, error } = await this.supabase.auth.getUser(token);
    if (error || !data.user) throw new UnauthorizedException('Token invalide ou expiré');
    if (data.user.app_metadata?.role !== 'admin') {
      throw new ForbiddenException('Accès réservé aux administrateurs');
    }
    request.user = data.user;
    return true;
  }
}
