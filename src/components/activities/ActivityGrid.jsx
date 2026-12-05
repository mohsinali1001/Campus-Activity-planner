import ActivityCard from './ActivityCard.jsx';

export default function ActivityGrid({ activities, planIds, onAdd }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {activities.map((activity) => (
        <li key={activity.id} className="flex">
          <div className="w-full">
            <ActivityCard activity={activity} inPlan={planIds.has(activity.id)} onAdd={onAdd} />
          </div>
        </li>
      ))}
    </ul>
  );
}
