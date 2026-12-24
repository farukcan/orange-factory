/** Turkish strings of the Commands page: the recipes of the project's justfile (spread into tr.ts). */

export const commandsTr = {
  navCommands: "Komutlar",
  commandsTitle: "justfile tarifleri",
  commandsName: "Komut",
  commandsDoc: "Açıklama",
  commandsGroup: "Grup",
  commandsEmpty: "justfile'da listelenecek tarif yok",
  commandsNoFile: "Bu projede justfile yok",
  commandsNoFileHint: "Proje köküne justfile adıyla bir dosya ekle; tarifleri burada listelenir. Örnek:",
  commandsExample: "# Testleri çalıştır\ntest:\n    npm test\n\n# Projeyi derle\n[group('yayın')]\nbuild:\n    npm run build\n",
  commandsNoJust: "justfile var ama just kurulu değil (PATH'te bulunamadı).",
  commandsInstall: "just kurulumu",
  commandsBroken: "just bu justfile'ı okuyamadı:",
};
