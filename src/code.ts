export type CodeLine = {text: string; seg: number};

export const CODE_LINES: CodeLine[] = [
  {seg: 0, text: 'async function satuBulan() {'},

  {seg: 1, text: '  // "Ku Tak membencimu, ku harapkan pun begitu"'},
  {seg: 1, text: '  const benci: boolean = false;'},
  {seg: 1, text: '  await aku.berharap({ balas: "sama" });'},

  {seg: 2, text: ''},
  {seg: 2, text: '  // "Tak ingin kau jauh, tapi takdir menginginkan kita untuk berpisah"'},
  {seg: 2, text: '  if (takdir.menginginkan === "berpisah") {'},
  {seg: 2, text: '    throw new Error("Tak ingin kau jauh, tapi kita harus berpisah");'},
  {seg: 2, text: '  }'},

  {seg: 3, text: ''},
  {seg: 3, text: '  // "Genggam tanganku sayang, dekat denganku, peluk diriku"'},
  {seg: 3, text: '  await genggamTangan({ status: "sayang", posisi: "dekat" });'},
  {seg: 3, text: '  pelukDiriku();'},

  {seg: 4, text: ''},
  {seg: 4, text: '  // "Berdiri tegak di depanku, cium keningku yang terakhir"'},
  {seg: 4, text: '  berdiriTegak(depanKu);'},
  {seg: 4, text: '  ciumKening({ tipe: "terakhir" });'},

  {seg: 5, text: ''},
  {seg: 5, text: '  // "Ku kan menghilang, jauh darimu. Takkan terlihat sehelai rambut pun..."'},
  {seg: 5, text: '  await aku.menghilang({ jarak: "jauh", terlihat: false, rambut: null });'},
  {seg: 5, text: '}'},
];
