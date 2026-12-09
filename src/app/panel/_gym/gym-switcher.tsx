"use client";

import { switchGym } from "./actions";

export function GymSwitcher({
  gyms,
  current,
}: {
  gyms: { id: string; name: string }[];
  current: string;
}) {
  return (
    <form action={switchGym}>
      <label className="sr-only" htmlFor="gymId">
        Gimnasio
      </label>
      <select
        id="gymId"
        name="gymId"
        defaultValue={current}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="h-9 max-w-40 rounded-ui border border-border bg-surface px-2 text-sm"
      >
        {gyms.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </select>
    </form>
  );
}
