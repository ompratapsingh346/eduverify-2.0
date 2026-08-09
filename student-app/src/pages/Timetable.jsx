import React, { useState, useEffect } from 'react';
import TopHeader from '../components/TopHeader';
import TimetableCard from '../components/TimetableCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getTimetable } from '../services/api';

export default function Timetable() {
  const days = [
    { key: 'monday', label: 'Mon', fullLabel: 'Monday' },
    { key: 'tuesday', label: 'Tue', fullLabel: 'Tuesday' },
    { key: 'wednesday', label: 'Wed', fullLabel: 'Wednesday' },
    { key: 'thursday', label: 'Thu', fullLabel: 'Thursday' },
    { key: 'friday', label: 'Fri', fullLabel: 'Friday' },
  ];

  const [activeDay, setActiveDay] = useState('friday');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDaySchedule = async (day) => {
    try {
      setLoading(true);
      setError(null);
      const res = await getTimetable(day);
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load timetable schedule');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDaySchedule(activeDay);
  }, [activeDay]);

  const schedule = data?.schedule || [];

  return (
    <div className="flex flex-col min-h-screen">
      <TopHeader title="Weekly Timetable" subtitle="Semester 7 Lecture Schedule" showGreeting={false} />

      <div className="p-4 sm:p-5 space-y-4">
        {/* Day Selector Pills */}
        <div className="flex items-center justify-between gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xs">
          {days.map((day) => {
            const isActive = activeDay === day.key;
            return (
              <button
                key={day.key}
                type="button"
                onClick={() => setActiveDay(day.key)}
                className={`flex-1 py-2.5 px-1 rounded-xl text-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold shadow-lg shadow-indigo-600/30'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }`}
              >
                <span className="block text-xs uppercase tracking-wider">{day.label}</span>
                <span className={`block text-[10px] mt-0.5 ${isActive ? 'text-indigo-200' : 'text-slate-400 dark:text-slate-500'}`}>
                  {day.key === 'friday' ? 'Today' : ''}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Day Banner */}
        <div className="flex items-center justify-between px-1 pt-1">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-wider text-indigo-600 dark:text-indigo-400">
              {days.find((d) => d.key === activeDay)?.fullLabel}
            </span>
            <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight m-0">
              {schedule.length} Scheduled Sessions
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Main Block • 2nd Floor</span>
        </div>

        {/* Schedule Cards */}
        {loading ? (
          <LoadingSkeleton type="timetable" count={4} />
        ) : error ? (
          <ErrorState onRetry={() => fetchDaySchedule(activeDay)} />
        ) : schedule.length > 0 ? (
          <div className="space-y-3">
            {schedule.map((item, index) => (
              <TimetableCard
                key={item.id || index}
                item={item}
                index={index}
                isActiveSlot={activeDay === 'friday' && index === 0}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No classes on this day"
            description="Enjoy your free time or utilize the campus library."
          />
        )}
      </div>
    </div>
  );
}
