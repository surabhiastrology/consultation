"use client";

import { useState } from "react";
import { MenuItem, Select } from "@mui/material";
import dayjs, { type Dayjs } from "dayjs";
import styles from "./BirthDetailsFields.module.css";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const selectSx = {
  width: "100%",
  minHeight: 48,
  backgroundColor: "#FCF7EE",
  borderRadius: "0.5rem",
  color: "#2A1400",
  fontFamily: "var(--font-body)",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E8D8B8" },
  "&:hover .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "#C8A84B",
  },
  "&.Mui-focused": { boxShadow: "0 0 0 2px rgba(200,168,75,.35)" },
  "&.Mui-error .MuiOutlinedInput-notchedOutline": { borderColor: "#DC2626" },
  "& .MuiSelect-select": { padding: "12px 28px 12px 10px", fontSize: 16, lineHeight: "24px" },
  "& .MuiSelect-icon": { color: "#8B1E1E", right: 5 },
};

const menuProps = {
  slotProps: {
    paper: {
      sx: {
        maxHeight: 320,
        border: "1px solid #E8D8B8",
        borderRadius: "12px",
        boxShadow: "0 12px 32px rgba(61,22,0,.16)",
        "& .MuiMenuItem-root.Mui-selected": { backgroundColor: "#F4EAD6" },
        "& .MuiMenuItem-root:hover": { backgroundColor: "#FFFBF0" },
      },
    },
  },
};

function PartSelect({
  label,
  placeholder,
  value,
  options,
  onChange,
  error,
  errorId,
}: {
  label: string;
  placeholder: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  error?: boolean;
  errorId?: string;
}) {
  return (
    <Select
      value={value}
      displayEmpty
      error={error}
      onChange={(event) => onChange(String(event.target.value))}
      inputProps={{ "aria-label": label, "aria-describedby": errorId }}
      MenuProps={menuProps}
      sx={selectSx}
      renderValue={(selected) =>
        selected ? (
          options.find((option) => option.value === selected)?.label
        ) : (
          <span className={styles.placeholder}>{placeholder}</span>
        )
      }
    >
      <MenuItem value="" disabled>
        {placeholder}
      </MenuItem>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} sx={{ minHeight: 44, fontSize: 15 }}>
          {option.label}
        </MenuItem>
      ))}
    </Select>
  );
}

const numbers = (count: number, start = 1, pad = false) =>
  Array.from({ length: count }, (_, index) => {
    const value = String(index + start).padStart(pad ? 2 : 1, "0");
    return { value, label: value };
  });

type FieldProps = {
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  error?: boolean;
};

export function BirthDateFields(props: FieldProps) {
  return <DateFields {...props} kind="birth" />;
}

export function AppointmentDateFields(props: FieldProps & { minDate: string }) {
  return <DateFields {...props} kind="appointment" />;
}

function DateFields({
  value,
  onChange,
  error,
  kind,
  minDate,
}: FieldProps & {
  kind: "birth" | "appointment";
  minDate?: string;
}) {
  const appointment = kind === "appointment";
  const fieldName = appointment ? "preferredDate" : "birthDate";
  const today = appointment && minDate ? dayjs(minDate) : dayjs();
  const [parts, setParts] = useState(() => ({
    day: value ? String(value.date()) : "",
    month: value ? String(value.month() + 1).padStart(2, "0") : "",
    year: value ? String(value.year()) : "",
  }));
  const year = Number(parts.year) || 2000;
  const days = parts.month ? dayjs(new Date(year, Number(parts.month), 0)).date() : 31;
  const currentYear = today.year();
  const years = Array.from({ length: appointment ? 11 : currentYear - 1899 }, (_, index) => {
    const value = String(appointment ? currentYear + index : currentYear - index);
    return { value, label: value };
  });
  function update(part: keyof typeof parts, value: string) {
    const next = { ...parts, [part]: value };
    const maxDay = next.month
      ? dayjs(new Date(Number(next.year) || 2000, Number(next.month), 0)).date()
      : 31;
    if (Number(next.day) > maxDay) next.day = "";
    setParts(next);
    if (!next.day || !next.month || !next.year) {
      onChange(null);
      return;
    }
    const date = dayjs(new Date(Number(next.year), Number(next.month) - 1, Number(next.day), 12));
    const outsideRange = appointment ? date.isBefore(today, "day") : date.isAfter(today, "day");
    onChange(outsideRange ? null : date);
  }
  return (
    <div
      className={`${styles.parts} ${styles.dateParts}`}
      role="group"
      aria-label={appointment ? "Preferred appointment date" : "Date of birth"}
    >
      <PartSelect
        label={appointment ? "Appointment day" : "Day of birth"}
        placeholder="Day"
        value={parts.day}
        options={numbers(days)}
        onChange={(v) => update("day", v)}
        error={error}
        errorId={error ? `${fieldName}-error` : undefined}
      />
      <PartSelect
        label={appointment ? "Appointment month" : "Month of birth"}
        placeholder="Month"
        value={parts.month}
        options={months.map((label, index) => ({
          value: String(index + 1).padStart(2, "0"),
          label,
        }))}
        onChange={(v) => update("month", v)}
        error={error}
        errorId={error ? `${fieldName}-error` : undefined}
      />
      <PartSelect
        label={appointment ? "Appointment year" : "Year of birth"}
        placeholder="Year"
        value={parts.year}
        options={years}
        onChange={(v) => update("year", v)}
        error={error}
        errorId={error ? `${fieldName}-error` : undefined}
      />
    </div>
  );
}

export function BirthTimeFields({ value, onChange, error }: FieldProps) {
  const [parts, setParts] = useState(() => ({
    hour: value ? String(value.hour() % 12 || 12) : "",
    minute: value ? String(value.minute()).padStart(2, "0") : "",
    period: value ? (value.hour() >= 12 ? "PM" : "AM") : "",
  }));
  function update(part: keyof typeof parts, value: string) {
    const next = { ...parts, [part]: value };
    setParts(next);
    if (!next.hour || !next.minute || !next.period) {
      onChange(null);
      return;
    }
    const hour = (Number(next.hour) % 12) + (next.period === "PM" ? 12 : 0);
    onChange(dayjs(new Date(2000, 0, 1, hour, Number(next.minute))));
  }
  return (
    <div className={`${styles.parts} ${styles.timeParts}`} role="group" aria-label="Time of birth">
      <PartSelect
        label="Birth hour"
        placeholder="Hour"
        value={parts.hour}
        options={numbers(12)}
        onChange={(v) => update("hour", v)}
        error={error}
        errorId={error ? "birthTime-error" : undefined}
      />
      <PartSelect
        label="Birth minute"
        placeholder="Min"
        value={parts.minute}
        options={numbers(60, 0, true)}
        onChange={(v) => update("minute", v)}
        error={error}
        errorId={error ? "birthTime-error" : undefined}
      />
      <PartSelect
        label="Birth time AM or PM"
        placeholder="AM/PM"
        value={parts.period}
        options={[
          { value: "AM", label: "AM" },
          { value: "PM", label: "PM" },
        ]}
        onChange={(v) => update("period", v)}
        error={error}
        errorId={error ? "birthTime-error" : undefined}
      />
    </div>
  );
}
