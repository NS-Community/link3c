"use client";

/**
 * React Bits · Squish Switch（按下时轨道轻微压扁，170ms 回弹）
 * 参考：https://reactbits.dev/components/squish-switch
 */
import { useState } from "react";

type SwitchProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  disabled?: boolean;
};

export default function SquishSwitch({ checked, onChange, label, disabled }: SwitchProps) {
  const [pressed, setPressed] = useState(false);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label || "切换状态"}
      className="switch"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
    >
      <span
        className="switch-track"
        data-on={checked}
        style={{ transform: pressed ? "scaleY(0.86)" : "none", transition: "transform 140ms ease, background-color 170ms ease" }}
      >
        <span className="switch-knob" />
      </span>
      {label ? <span>{label}</span> : null}
    </button>
  );
}
