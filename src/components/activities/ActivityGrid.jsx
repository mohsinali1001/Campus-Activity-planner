import ActivityCard from './ActivityCard.jsx';

export default function ActivityGrid({ activities, planIds, conflictingIds, onAdd }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {activities.map((activity) => (
        <li key={activity.id} className="flex min-w-0">
          <div className="w-full min-w-0">
            <ActivityCard
              activity={activity}
              inPlan={planIds.has(activity.id)}
              hasConflict={conflictingIds.has(activity.id)}
              onAdd={onAdd}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
