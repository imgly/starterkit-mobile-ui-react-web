import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import classes from './Slider.module.css';

type SliderProps = {
  min: number;
  max: number;
  value: number;
  step?: number;
  ariaLabel?: string;
  /** Called on every change, with the value rounded to `step`. */
  onChange?: (value: number) => void;
  /** Called once before the first change of a drag or key press. */
  onBeforeChange?: () => void;
  /** Called once when a drag or key press that changed the value ends. */
  onAfterChange?: () => void;
};

const Slider = ({
  min,
  max,
  value,
  step = 1,
  ariaLabel,
  onChange,
  onBeforeChange,
  onAfterChange
}: SliderProps) => {
  // While the user moves the thumb, it follows the pointer instead of the
  // `value` prop, which only catches up after the engine has applied the change.
  const [movingValue, setMovingValue] = useState<number | null>(null);
  const hasMoved = useRef(false);
  // Browsers repeat the final value in a `change` event after the release.
  const releasedValue = useRef<number | null>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.currentTarget.valueAsNumber;
    if (!hasMoved.current && nextValue === releasedValue.current) return;
    if (!hasMoved.current) {
      hasMoved.current = true;
      onBeforeChange?.();
    }
    setMovingValue(nextValue);
    onChange?.(nextValue);
  };

  const handleStart = () => {
    releasedValue.current = null;
  };

  const handleEnd = () => {
    releasedValue.current = movingValue;
    if (hasMoved.current) {
      hasMoved.current = false;
      onAfterChange?.();
    }
    setMovingValue(null);
  };

  return (
    <input
      type="range"
      className={classes.slider}
      aria-label={ariaLabel}
      min={min}
      max={max}
      step={step}
      value={movingValue ?? value}
      onChange={handleChange}
      onPointerDown={handleStart}
      onKeyDown={handleStart}
      onPointerUp={handleEnd}
      onPointerCancel={handleEnd}
      onKeyUp={handleEnd}
      onBlur={handleEnd}
    />
  );
};
export default Slider;
