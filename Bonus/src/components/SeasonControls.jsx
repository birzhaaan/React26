export default function SeasonControls({
  season,
  playing,
  finished,
  speeds,
  speedIndex,
  onNext,
  onToggle,
  onFinish,
  onSpeed,
}) {
  const total = season.fixtures.length;
  const progress = (season.matchday / total) * 100;

  return (
    <div className="controls">
      <div className="progress">
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="progress-label">
          Matchday <strong>{season.matchday}</strong> / {total}
        </span>
      </div>

      <div className="buttons">
        <button type="button" onClick={onNext} disabled={finished}>
          Next matchday
        </button>

        <button
          type="button"
          className="primary"
          onClick={onToggle}
          disabled={finished}
        >
          {playing ? "Pause" : "Auto play"}
        </button>

        <div className="speed" role="group" aria-label="Playback speed">
          {speeds.map((speed, index) => (
            <button
              key={speed.label}
              type="button"
              className={index === speedIndex ? "active" : ""}
              onClick={() => onSpeed(index)}
            >
              {speed.label}
            </button>
          ))}
        </div>

        <button type="button" className="ghost" onClick={onFinish} disabled={finished}>
          Simulate to end
        </button>
      </div>
    </div>
  );
}
