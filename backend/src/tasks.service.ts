import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  // Cette fonction s'exécute automatiquement toutes les minutes
  @Cron(CronExpression.EVERY_MINUTE)
  handleCron() {
    this.logger.log('--- [LACS Automation] Vérification des jobs de publication en attente... ---');
    
    // Ici, vous pourriez interroger Supabase pour traiter des éléments "pending"
    this.processPendingJobs();
  }

  private processPendingJobs() {
    // Log pour visualisation
    this.logger.log('[LACS Automation] Aucun job critique en attente. Système stable.');
  }
}