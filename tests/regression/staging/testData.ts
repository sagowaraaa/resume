function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomCyrillicWord(minLen = 4, maxLen = 9) {
  const letters = "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ";
  const len = randInt(minLen, maxLen);

  let w = "";
  for (let i = 0; i < len; i++) w += letters[randInt(0, letters.length - 1)];

  return w[0] + w.slice(1).toLowerCase();
}

export function randomFioTwoWords() {
  return `${randomCyrillicWord()} ${randomCyrillicWord()}`;
}
