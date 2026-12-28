// There is no server yet, so this file plays the other student.
// When real matching is added, only this file and use-chat-room.ts need to change.
import universities from "@/data/universities.json";

export type University = (typeof universities)[number];

export const SEARCH_MS = 2800;
export const LEAVE_MS = 2200;

// The partner says these one by one, then leaves the room.
const SCRIPTS = [
  [
    "Merhaba! Nasılsın?",
    "Ben de iyiyim. Hangi bölümdesin?",
    "Güzelmiş. Benim bu hafta finallerim var, kütüphaneden çıkamıyorum.",
    "Sizin kampüs nasıl, kalabalık mı bu aralar?",
    "Bizde de öyle, yemekhane sırası bitmiyor.",
    "Neyse, derse dönmem lazım. Sana kolay gelsin!",
  ],
  [
    "Selam, burada ilk defa biriyle eşleştim.",
    "Kaçıncı sınıftasın?",
    "Ben üçüncü sınıfım, staj arıyorum.",
    "Bir önerin olursa duymak isterim.",
    "Not aldım, teşekkürler!",
    "Otobüsüm geldi, kaçtım ben. Görüşürüz!",
  ],
];

export function pickScript(): string[] {
  return SCRIPTS[Math.floor(Math.random() * SCRIPTS.length)];
}

// A random university that is not the user's own.
export function pickPartner(ownUniversity: string): University {
  const others = universities.filter((university) => university.name !== ownUniversity);
  return others[Math.floor(Math.random() * others.length)];
}

// Longer messages take longer to write.
export function typingTime(message: string): number {
  return 700 + message.length * 28;
}
