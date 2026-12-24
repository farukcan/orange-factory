/** Turkish strings of the property rows above the visual editor (spread into tr.ts). */

export const propertiesTr = {
  properties: "Özellikler",
  propertyAdd: "Özellik ekle",
  propertyName: "Özellik adı",
  propertyType: "Türü",
  propertyText: "Metin",
  propertyNumber: "Sayı",
  propertyYesNo: "Evet / hayır",
  propertyList: "Liste (virgülle ayrılır)",
  propertyExists: (name: string): string => `“${name}” zaten var`,
  propertyRemove: (name: string): string => `Özelliği sil: ${name}`,
  propertyRefused: (message: string): string => `Değişiklik yazılamadı: ${message}`,
  editInSource: "Kaynak'ta düzenle",
  fixInSource: "Kaynak'ta düzelt",
};
