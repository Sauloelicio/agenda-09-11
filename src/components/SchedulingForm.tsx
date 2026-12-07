
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MessageSquare } from "lucide-react";
import { ClientForm } from './ClientForm';
import { DateSelector } from './DateSelector';
import { TimeSelector } from './TimeSelector';
import { ScheduleSummary } from './ScheduleSummary';
import { ScheduleButton } from './ScheduleButton';
import { RescheduleDialog } from './RescheduleDialog';
import { BusinessHours } from './BusinessHours';

export const SchedulingForm = () => {
  return (
    <Card className="border-border/70 bg-card shadow-sm">
      <CardHeader className="pb-4 text-center">
        <CardTitle className="flex items-center justify-center gap-2 font-display text-xl font-semibold text-foreground">
          <Calendar className="h-5 w-5 text-primary-ink" aria-hidden="true" />
          Agende seu horário
        </CardTitle>
        <p className="text-muted-foreground text-sm">
          Preencha os dados para agendar seu atendimento
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <ClientForm />
        <DateSelector />
        <TimeSelector />
        <ScheduleSummary />
        <ScheduleButton />
        <RescheduleDialog />
        <BusinessHours />
      </CardContent>
    </Card>
  );
};
