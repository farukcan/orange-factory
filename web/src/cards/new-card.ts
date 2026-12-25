import type {Card, CardClass, CardIndex, CardSchema, ClassRole, SchemaProperty} from "../../../shared/cards";
import {isReadOnly, numberError} from "./field-value";

/** What the new card form asks, what it starts with and what it sends (MD-025). Pure. */

export type NewCardField = {name: string; property: SchemaProperty; required: boolean};
export type FieldValues = Record<string, unknown>;

/** The cards a relation field picks from; null for a plain field. */
export const choicesFor = (field: string, cls: CardClass, index: CardIndex): Card[] | null => {
  const target = cls.settings?.relations[field];
  return target === undefined ? null : index.cards.filter((card) => card.classPath === target);
};

/** The title, the required fields, then the optional ones. The panel and the agents fill the rest of a class with a role. */
export const newCardFields = ({properties, required}: CardSchema, role: ClassRole | null): NewCardField[] => {
  const asked = Object.entries(properties).map(([name, property]) => ({name, property, required: required.includes(name)}))
    .filter((field) => field.name !== "title" && field.name !== "created" && (role === null || (field.required && field.name !== "status")));
  return [{name: "title", property: properties.title ?? {type: "string"}, required: true},
    ...asked.filter((field) => field.required), ...asked.filter((field) => !field.required)];
};

/** The defaults. A required checkbox without one starts as the "no" it shows. */
export const startValues = (fields: NewCardField[]): FieldValues => Object.fromEntries(fields.flatMap(({name, property, required}) =>
  "default" in property ? [[name, property.default]] : required && property.type === "boolean" ? [[name, false]] : []));

const isEmpty = (value: unknown): boolean =>
  value === undefined || value === null || (typeof value === "string" && value.trim() === "") || (Array.isArray(value) && value.length === 0);

/** Required fields still empty; one the form cannot fill (a list of objects) does not count. */
export const missingFields = (fields: NewCardField[], values: FieldValues): string[] => fields
  .filter(({name, property, required}) => required && !isReadOnly(property, values[name]) && isEmpty(values[name])).map(({name}) => name);

/** A number field or list holds text or a fraction it does not take: the card cannot be created. */
export const hasBadNumber = (fields: NewCardField[], values: FieldValues): boolean =>
  fields.some(({name, property}) => numberError(property, values[name]) !== null);

/** The request's `fields`: null for an emptied one, so its default does not come back. */
export const sentFields = (fields: NewCardField[], values: FieldValues): FieldValues => Object.fromEntries(fields
  .filter(({name, property}) => name !== "title" && !isReadOnly(property, values[name]))
  .map(({name}) => [name, isEmpty(values[name]) ? null : values[name]]));
