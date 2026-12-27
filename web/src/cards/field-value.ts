import type {SchemaProperty} from "../../../shared/cards";

/** What a field's schema and value say about its form control. Pure. */

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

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
const isNumberField = (property: SchemaProperty): boolean => {
  const types = [property.type].flat();
  return property.enum === undefined && !types.includes("string") && (types.includes("number") || types.includes("integer"));
};

const isNumberList = (property: SchemaProperty): boolean =>
  property.enum === undefined && typeOf(property) === "array" && property.items !== undefined && isNumberField(property.items);

/** Whether `numberError` can find something in the field. */
export const takesNumbers = (property: SchemaProperty): boolean => isNumberField(property) || isNumberList(property);

const singleError = (property: SchemaProperty, value: unknown): "fieldNotNumber" | "fieldNotInteger" | null =>
  (!isNumberField(property) ? null : typeof value === "string" ? "fieldNotNumber"
    : typeof value === "number" && !Number.isInteger(value) && ![property.type].flat().includes("number") ? "fieldNotInteger" : null);

const ITEM_ERRORS = {fieldNotNumber: "itemNotNumber", fieldNotInteger: "itemNotInteger"} as const;

/**
 * What is wrong with a number field's value or a number list's first bad item, typed here or read from the file, as
 * its message's key: text, or a fraction where only whole numbers go.
 */
export const numberError = (property: SchemaProperty, value: unknown): keyof typeof ITEM_ERRORS | (typeof ITEM_ERRORS)[keyof typeof ITEM_ERRORS] | null => {
  const {items} = property;
  if (items === undefined || !isNumberList(property) || !Array.isArray(value)) {
    return singleError(property, value);
  }
  const error = value.map((item) => singleError(items, item)).find((found) => found !== null);
  return error === undefined ? null : ITEM_ERRORS[error];
};

/** Whether a left box's text goes to the field. The same text typed again does only over an error: a quoted "5" becomes 5. */
export const isToApply = (typed: boolean, text: string, shown: string, invalid: boolean): boolean => typed && (text !== shown || invalid);

/** A number box's text as the field's value. Not a number: the text itself, so the form can show it as an error. */
export const parseNumber = (text: string): number | string | undefined =>
  (text.trim() === "" ? undefined : Number.isFinite(Number(text)) ? Number(text) : text.trim());

/** A comma box's text as the field's list; numbers where the schema says so. */
export const parseList = (property: SchemaProperty, text: string): unknown[] => {
  const items = text.split(",").map((item) => item.trim()).filter((item) => item !== "");
  return isNumberList(property) ? items.map(parseNumber) : items;
};
