import type {propertiesTr} from "./properties.tr";

/** English strings of the property rows above the visual editor. */

export const propertiesEn: typeof propertiesTr = {
  properties: "Properties",
  propertyAdd: "Add property",
  propertyName: "Property name",
  propertyType: "Type",
  propertyText: "Text",
  propertyNumber: "Number",
  propertyYesNo: "Yes / no",
  propertyList: "List (comma separated)",
  propertyExists: (name) => `“${name}” already exists`,
  propertyRemove: (name) => `Remove property: ${name}`,
  propertyRefused: (message) => `The change could not be written: ${message}`,
  editInSource: "Edit in Source",
  fixInSource: "Fix it in Source",
};
