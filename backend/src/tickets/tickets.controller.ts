import { Controller, Get, Post, Patch, Param, Body, HttpException, HttpStatus } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as nodemailer from 'nodemailer';

@Controller('tickets')
export class TicketsController {
  private supabase: SupabaseClient;
  private transporter;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL || 'http://localhost:54321';
    const supabaseKey = process.env.SUPABASE_KEY || 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH';
    this.supabase = createClient(supabaseUrl, supabaseKey);

    // Configuration du transporteur d'e-mails
    this.transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email', 
      port: 587,
      auth: {
        user: 'neal.yundt@ethereal.email',
        pass: 'P9JYFfA3aTcx3Xe56X',
      },
    });
  }

  // 1. Récupérer tous les tickets
  @Get()
  async getAllTickets() {
    const { data, error } = await this.supabase
      .from('tickets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    return data;
  }

  // 2. Créer un ticket + Envoyer l'e-mail automatique
  @Post()
  async createTicket(@Body() body: { student_name: string; email: string; category: string; description: string }) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const ticketNumber = `TKT-${randomNum}`;

    const { data, error } = await this.supabase
      .from('tickets')
      .insert([
        {
          ticket_number: ticketNumber,
          student_name: body.student_name,
          email: body.email,
          category: body.category,
          description: body.description,
          status: 'En attente',
        },
      ])
      .select()
      .single();

    if (error) throw new HttpException(error.message, HttpStatus.BAD_REQUEST);

    // Envoi de l'e-mail de confirmation
    try {
      await this.transporter.sendMail({
        from: '"Student HUB Support" <support@hel.be>',
        to: body.email,
        subject: `Confirmation de votre signalement - ${ticketNumber}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #0f2c59;">
            <h2>Bonjour ${body.student_name},</h2>
            <p>Votre signalement a bien été pris en compte par l'administration du Student HUB.</p>
            <p>Voici votre numéro de ticket unique :</p>
            <div style="background: #f4f7fc; padding: 15px; font-size: 20px; font-weight: bold; display: inline-block; border-radius: 8px;">
              ${ticketNumber}
            </div>
            <p>Catégorie : <strong>${body.category}</strong></p>
            <p>Nous traiterons votre demande dans les plus brefs délais.</p>
            <br/>
            <p style="font-size: 12px; color: #666;">Ceci est un message automatique, merci de ne pas y répondre directement.</p>
          </div>
        `,
      });
    } catch (mailErr) {
      console.error("Erreur lors de l'envoi du mail (le ticket est quand même créé) :", mailErr);
    }

    return {
      success: true,
      message: 'Ticket créé et e-mail de confirmation envoyé',
      ticket: data,
    };
  }

  // 3. Modification du statut d'un ticket (En attente -> En cours -> Résolu)
  @Patch(':id/status')
  async updateTicketStatus(@Param('id') id: string, @Body('status') status: string) {
    const { data, error } = await this.supabase
      .from('tickets')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    return { success: true, ticket: data };
  }
}