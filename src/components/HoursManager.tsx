import React from 'react';
import { Clock, Save, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabaseClient';
import type { OperatingHours } from '../types';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface HoursManagerProps {
  hours: OperatingHours[];
  onUpdate: () => void;
}

const HoursManager: React.FC<HoursManagerProps> = ({ hours, onUpdate }) => {
  const { t } = useTranslation();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [editMode, setEditMode] = React.useState(false);
  const [selectedDays, setSelectedDays] = React.useState<number[]>([]);
  
  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const isClosed = formData.get('is_closed') === 'true';
      const updates = selectedDays.map(dayIndex => ({
        day_of_week: dayIndex,
        is_closed: isClosed,
        opens_at: isClosed ? null : formData.get('opens_at'),
        closes_at: isClosed ? null : formData.get('closes_at'),
        updated_at: new Date().toISOString()
      }));

      const { error } = await supabase
        .from('operating_hours')
        .upsert(updates, { onConflict: 'day_of_week' });

      if (error) throw error;

      onUpdate();
      setEditMode(false);
      setSelectedDays([]);
    } catch (err) {
      console.error('Error updating hours:', err);
      setError(err instanceof Error ? err.message : 'Failed to update hours');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (dayIndex: number) => {
    setSelectedDays(prev =>
      prev.includes(dayIndex)
        ? prev.filter(d => d !== dayIndex)
        : [...prev, dayIndex]
    );
  };

  const getDefaultHours = () => {
    const selectedDay = hours.find(h => h.day_of_week === selectedDays[0]);
    return {
      opens_at: selectedDay?.opens_at || '09:00',
      closes_at: selectedDay?.closes_at || '17:00',
      is_closed: selectedDay?.is_closed || false
    };
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold flex items-center">
          <Clock className="w-6 h-6 mr-2" />
          Operating Hours
        </h2>
        {!editMode && (
          <button
            onClick={() => setEditMode(true)}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Edit Hours
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <X className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {editMode ? (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Day Selection */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {DAYS.map((day, index) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(index)}
                className={`p-2 rounded-md border ${
                  selectedDays.includes(index)
                    ? 'bg-blue-500 text-white border-blue-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {selectedDays.length > 0 && (
            <>
              {/* Hours Selection */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <div className="space-x-4">
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        name="is_closed"
                        value="false"
                        defaultChecked={!getDefaultHours().is_closed}
                        className="form-radio h-4 w-4 text-blue-600"
                      />
                      <span className="ml-2">Open</span>
                    </label>
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        name="is_closed"
                        value="true"
                        defaultChecked={getDefaultHours().is_closed}
                        className="form-radio h-4 w-4 text-blue-600"
                      />
                      <span className="ml-2">Closed</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Opens At
                    </label>
                    <input
                      type="time"
                      name="opens_at"
                      defaultValue={getDefaultHours().opens_at}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Closes At
                    </label>
                    <input
                      type="time"
                      name="closes_at"
                      defaultValue={getDefaultHours().closes_at}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditMode(false);
                    setSelectedDays([]);
                    setError(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </>
          )}
        </form>
      ) : (
        <div className="space-y-2">
          {DAYS.map((day, index) => {
            const dayHours = hours.find(h => h.day_of_week === index);
            return (
              <div
                key={day}
                className={`flex justify-between items-center py-2 ${
                  index === new Date().getDay() ? 'font-medium' : ''
                }`}
              >
                <span>{day}</span>
                <span>
                  {dayHours?.is_closed
                    ? 'Closed'
                    : `${dayHours?.opens_at?.slice(0, 5)} - ${dayHours?.closes_at?.slice(0, 5)}`}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HoursManager;