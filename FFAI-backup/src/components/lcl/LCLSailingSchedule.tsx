import { useState, useEffect } from 'react';
import { Ship, Calendar, Clock, Anchor, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getSailingSchedules, formatDate } from '@/lib/lcl-rating-engine';
import { LCLRate, SailingSchedule } from '@/data/lcl-rates';

interface LCLSailingScheduleProps {
  pol: string;
  pod: string;
}

interface ScheduleEntry {
  rate: LCLRate;
  sailing: SailingSchedule;
  dates: { cutoff: Date; departure: Date; arrival: Date };
}

export function LCLSailingSchedule({ pol, pod }: LCLSailingScheduleProps) {
  const [schedules, setSchedules] = useState<ScheduleEntry[]>([]);
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => {
    if (pol && pod) {
      const results = getSailingSchedules(pol, pod);
      setSchedules(results);
    } else {
      setSchedules([]);
    }
  }, [pol, pod]);

  // Get dates for the current week view
  const getWeekDates = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + (weekOffset * 7));
    
    const dates = [];
    for (let i = 0; i < 14; i++) { // Show 2 weeks
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const weekDates = getWeekDates();
  const startDate = weekDates[0];
  const endDate = weekDates[weekDates.length - 1];

  // Filter schedules for current view
  const filteredSchedules = schedules.filter(schedule => {
    const depDate = schedule.dates.departure;
    return depDate >= startDate && depDate <= endDate;
  });

  if (!pol || !pod) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Calendar className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">View Sailing Schedule</h3>
          <p className="text-muted-foreground text-center max-w-md">
            Select an origin port and destination port to view the sailing schedule with vessel departures.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Week Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Ship className="h-5 w-5 text-primary" />
            {pol} → {pod} Sailing Schedule
          </h3>
          <p className="text-sm text-muted-foreground">
            {formatDate(startDate)} - {formatDate(endDate)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setWeekOffset(prev => prev - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setWeekOffset(0)}
          >
            Today
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setWeekOffset(prev => prev + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Schedule Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">Carrier</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Cutoff</TableHead>
                <TableHead>Departure</TableHead>
                <TableHead>Arrival</TableHead>
                <TableHead className="text-center">Transit</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSchedules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No sailings scheduled for this period
                  </TableCell>
                </TableRow>
              ) : (
                filteredSchedules.map((schedule, index) => {
                  const isCutoffPassed = schedule.dates.cutoff < new Date();
                  return (
                    <TableRow key={`${schedule.rate.id}-${schedule.sailing.carrier}-${index}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Ship className="h-4 w-4 text-primary" />
                          <span className="font-medium">{schedule.sailing.carrier}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{schedule.rate.service}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className={isCutoffPassed ? 'text-muted-foreground line-through' : ''}>
                          {formatDate(schedule.dates.cutoff)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {schedule.sailing.cutoff}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{formatDate(schedule.dates.departure)}</div>
                        <div className="text-xs text-muted-foreground">
                          {schedule.sailing.departs}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>{formatDate(schedule.dates.arrival)}</div>
                        <div className="text-xs text-muted-foreground">
                          {schedule.sailing.arrives}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary">
                          {schedule.sailing.transitDays} days
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          size="sm" 
                          variant={isCutoffPassed ? 'outline' : 'default'}
                          disabled={isCutoffPassed}
                        >
                          {isCutoffPassed ? 'Closed' : 'Book'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{filteredSchedules.length}</div>
            <p className="text-sm text-muted-foreground">Sailings This Period</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">
              {[...new Set(filteredSchedules.map(s => s.sailing.carrier))].length}
            </div>
            <p className="text-sm text-muted-foreground">Carriers Available</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">
              {Math.min(...(filteredSchedules.map(s => s.sailing.transitDays) || [0]))} days
            </div>
            <p className="text-sm text-muted-foreground">Fastest Transit</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">Weekly</div>
            <p className="text-sm text-muted-foreground">Service Frequency</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
