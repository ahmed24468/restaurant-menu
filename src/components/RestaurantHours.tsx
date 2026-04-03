import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock } from 'lucide-react';
import type { OperatingHours } from '../types';

interface RestaurantHoursProps {
  hours: OperatingHours[];
}

const RestaurantHours: React.FC<RestaurantHoursProps> = ({ hours }) => {
  const { t } = useTranslation();
  const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = new Date().getDay();

  const formatTime = (time: string | null) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(parseInt(hours, 10));
    date.setMinutes(parseInt(minutes, 10));
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="h-5 w-5 text-blue-500" />
        <h2 className="text-lg font-semibold">{t('operating_hours')}</h2>
      </div>
      <div className="space-y-2">
        {hours.map((schedule) => (
          <div
            key={schedule.day_of_week}
            className={`flex justify-between items-center p-2 rounded ${
              schedule.day_of_week === today ? 'bg-blue-50' : ''
            }`}
          >
            <span className="font-medium">
              {t(daysOfWeek[schedule.day_of_week])}
              {schedule.day_of_week === today && (
                <span className="ml-2 text-sm text-blue-600">({t('today')})</span>
              )}
            </span>
            <span className="text-gray-600">
              {schedule.is_closed ? (
                t('closed')
              ) : (
                `${formatTime(schedule.opens_at)} - ${formatTime(schedule.closes_at)}`
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RestaurantHours;