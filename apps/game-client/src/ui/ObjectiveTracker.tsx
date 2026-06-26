type ObjectiveTrackerProps = {
  title: string;
  objective: string;
};

export const ObjectiveTracker = ({ title, objective }: ObjectiveTrackerProps) => (
  <section className="objective-tracker" aria-label="Current objective">
    <strong>{title}</strong>
    <span>{objective}</span>
  </section>
);
