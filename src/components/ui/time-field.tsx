import React from "react";

interface TimeFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

// Enforce HH:MM:SS.MM with lightweight masking (no external picker)
export const TimeField: React.FC<TimeFieldProps> = ({ id, value, onChange, placeholder = "00:00:00.00", className }) => {
  const sanitize = (raw: string): string => {
    // Keep digits only, limit to 10 digits (HHMMSSMM)
    const digits = raw.replace(/\D/g, "").slice(0, 10);
    const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 6), digits.slice(6, 8)];
    let out = "";
    if (parts[0]) out += parts[0].padStart(2, "0");
    if (parts[1] !== "") out += ":" + parts[1].padStart(2, "0");
    if (parts[2] !== "") out += ":" + parts[2].padStart(2, "0");
    if (parts[3] !== "") out += "." + parts[3].padStart(2, "0");
    return out;
  };

  const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const next = sanitize(e.target.value);
    onChange(next);
  };

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      data-no-timepicker
      placeholder={placeholder}
      value={value}
      onChange={handleChange}
      className={className || "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"}
      title="Format: HH:MM:SS.MM"
    />
  );
};

export default TimeField; 