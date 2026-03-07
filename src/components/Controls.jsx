export default function Controls({
  isRunning,
  hasStarted,
  onStart,
  onPause,
  onReset,
  disabled,
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
      {!isRunning ? (
        <button
          onClick={onStart}
          disabled={disabled}
          className="btn-primary min-w-[100px] disabled:cursor-not-allowed disabled:opacity-50 md:min-w-[120px]"
        >
          {hasStarted ? "Resume" : "Start"}
        </button>
      ) : (
        <button onClick={onPause} className="btn-secondary min-w-[100px] md:min-w-[120px]">
          Pause
        </button>
      )}

      <button
        onClick={onReset}
        disabled={!hasStarted}
        className="btn-danger min-w-[100px] disabled:cursor-not-allowed disabled:opacity-50 md:min-w-[120px]"
      >
        Reset
      </button>
    </div>
  );
}
