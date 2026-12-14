/** A titled list of checkboxes over `names`; `picked` is the checked subset. */
export const Checklist = ({legend, names, picked, onChange}: {legend: string; names: string[]; picked: string[]; onChange: (next: string[]) => void}) => (
  <fieldset className="cell checklist">
    <legend className="label">{legend}</legend>
    {names.map((name) => (
      <label key={name} className="row">
        <input type="checkbox" checked={picked.includes(name)}
          onChange={() => onChange(picked.includes(name) ? picked.filter((item) => item !== name) : [...picked, name])} /> {name}
      </label>
    ))}
  </fieldset>
);
