import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock } from 'lucide-react';
import type { OperatingHours } from '../types';

interface RestaurantStatusProps {
  hours: OperatingHours[];
}

const RestaurantStatus: React.FC<RestaurantStatusProps> = ({ hours }) => {
  const { t } = useTranslation();
  const today = new Date().getDay();
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
  const todayHours = hours.find(h => h.day_of_week === today);
  
  const isOpen = React.useMemo(() => {
    if (!todayHours || todayHours.is_closed) return false;
    if (!todayHours.opens_at || !todayHours.closes_at) return false;
    
    return currentTime >= todayHours.opens_at && currentTime <= todayHours.closes_at;
  }, [todayHours, currentTime]);

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-500" />
          <span className="font-medium">
            {isOpen ? (
              <span className="text-green-600">{t('hours.open')}</span>
            ) : (
              <span className="text-red-600">{t('hours.closed')}</span>
            )}
          </span>
        </div>
        {todayHours && !todayHours.is_closed && (
          <span className="text-gray-600">
            {todayHours.opens_at?.slice(0, 5)} - {todayHours.closes_at?.slice(0, 5)}
          </span>
        )}
      </div>
    </div>
  );
};

export default RestaurantStatus;