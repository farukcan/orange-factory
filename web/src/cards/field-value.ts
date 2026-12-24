import type {SchemaProperty} from "../../../shared/cards";

/** What a field's schema and value say about its form control. Pure. */

export const typeOf = (property: SchemaProperty): string | undefined =>
  (Array.isArray(property.type) ? property.type.find((type) => type !== "null") : property.type);

/** The comma box would turn objects into plain texts and cut a text at its own comma. */
const notForCommaBox = (property: SchemaProperty, value: unknown): boolean =>
  (property.items !== undefined && typeOf(property.items) === "object")
  || (Array.isArray(value) && value.some((item) => (typeof item === "object" && item !== null) || (typeof item === "string" && item.includes(","))));

/** No control for it here: an object, a list the comma box would damage, or a value that turned out to be one. */
export const isReadOnly = (property: SchemaProperty, value: unknown): boolean => {
  const type = typeOf(property);
  return property.enum === undefined && type !== "boolean" && type !== "number" && type !== "integer"
    && (type === "object" || (type === "array" ? notForCommaBox(property, value) : typeof value === "object" && value !== null));
};

/** A field that also allows text is not one: it takes any text. */
export const isNumberField = (property: SchemaProperty): boolean => {
  const types = [property.type].flat();
  return property.enum === undefined && !types.includes("string") && (types.includes("number") || types.includes("integer"));
};

/** Text in a number field: typed here or read from the file. */
export const isNotNumber = (property: SchemaProperty, value: unknown): boolean => typeof value === "string" && isNumberField(property);

/** A number box's text as the field's value. Not a number: the text itself, so the form can show it as an error. */
export const parseNumber = (text: string): number | string | undefined =>
  (text.trim() === "" ? undefined : Number.isFinite(Number(text)) ? Number(text) : text.trim());

/** A comma box's text as the field's list; numbers where the schema says so. */
export const parseList = (property: SchemaProperty, text: string): unknown[] => {
  const items = text.split(",").map((item) => item.trim()).filter((item) => item !== "");
  return property.items !== undefined && isNumberField(property.items) ? items.map(parseNumber) : items;
};
