// Write the real addresses here before the app is published. The brackets show in the app.
const SUPPORT_EMAIL = "[destek e-postası]";
const SOCIAL_MEDIA = "[sosyal medya hesabı]";
const PAYMENT_PROVIDER = "[ödeme kuruluşu]";

// The three rules everybody has to accept before the first chat.
export const mainRules = [
  { rule: "Cinsel sohbet yasak", detail: "İkiniz de istiyor olsanız bile." },
  {
    rule: "Çıplak fotoğraf istemek ve cinsel teklif yasak",
    detail: "Bunun için başka bir uygulamaya çağırmak ya da para istemek de öyle.",
  },
  { rule: "Tehdit ve taciz yasak", detail: "Seni rahatsız eden olursa şikâyet et." },
];

export const allRules = [
  {
    title: "Sohbet kuralları",
    items: mainRules.map(({ rule, detail }) => `${rule}. ${detail}`),
  },
  {
    title: "Kuralı bozarsan",
    items: [
      "Moderatör sohbeti inceler, seni uyarabilir veya yasaklayabilir.",
      "Bir hafta içinde birden fazla kişi seni şikâyet ederse inceleme bitene kadar sohbete giremezsin.",
      `Yanlışlıkla yasaklandığını düşünüyorsan kanıtınla birlikte bize yaz: ${SUPPORT_EMAIL}`,
    ],
  },
  {
    title: "Kimler katılabilir",
    items: [
      "Desteklenen bir üniversiteden e-posta adresi olan herkes.",
      "Hesabında yapılan her şeyden sen sorumlusun. Hesabını kimseyle paylaşma.",
    ],
  },
  {
    title: "Neleri saklıyoruz",
    items: [
      "Üniversite e-posta adresini.",
      "Geçiş anahtarı (passkey) oluşturursan cihazına bağlı açık anahtarı. Yüzün ve parmak izin cihazından çıkmaz.",
      "Sohbetleri 30 gün. Şikâyet edilen veya işaretlenen sohbetler daha uzun kalabilir, moderatör kararından sonra en fazla bir yıl.",
      "Şikâyetleri ve uyarıları bir yıl, yasakları sürdükleri kadar.",
    ],
  },
  {
    title: "Bilgilerini kim görebilir",
    items: [
      "Sohbet ettiğin kişi yalnızca üniversiteni görür.",
      "Moderatör, şikâyet edilen veya işaretlenen sohbetleri ve ilgili e-posta adreslerini görebilir. Her erişim kayda geçer.",
      "Yapay zekâ bu sohbetlerin incelenmesine yardım edebilir. Ad ve e-posta görmez, kararı da o vermez.",
    ],
  },
  {
    title: "Premium üyelik",
    items: [
      "Bir kez ödersin, otomatik yenilenmez.",
      `Ödemeyi alan kuruluş üniversite e-posta adresini de görür: ${PAYMENT_PROVIDER}`,
      `Ödemeden bir saat sonra üyeliğin hâlâ açılmadıysa bize yaz: ${SUPPORT_EMAIL}`,
    ],
  },
  {
    title: "İletişim",
    items: [`E-posta: ${SUPPORT_EMAIL}`, `Sosyal medya: ${SOCIAL_MEDIA}`],
  },
];
