// Not decided yet. A rule that needs one of these stays hidden until it is written here.
const SUPPORT_EMAIL: string = "";
const SOCIAL_MEDIA: string = "";
const PAYMENT_PROVIDER: string = "";

// The three rules everybody has to accept before the first chat.
export const mainRules = [
  { rule: "Cinsel sohbet yasak", detail: "İkiniz de istiyor olsanız bile." },
  {
    rule: "Çıplak fotoğraf istemek ve cinsel teklif yasak",
    detail: "Bunun için başka bir uygulamaya çağırmak ya da para istemek de öyle.",
  },
  { rule: "Tehdit ve taciz yasak", detail: "Seni rahatsız eden olursa şikâyet et." },
];

const sections = [
  {
    title: "Sohbet kuralları",
    items: mainRules.map(({ rule, detail }) => `${rule}. ${detail}`),
  },
  {
    title: "Kuralı bozarsan",
    items: [
      "Moderatör sohbeti inceler, seni uyarabilir veya yasaklayabilir.",
      "Bir hafta içinde birden fazla kişi seni şikâyet ederse inceleme bitene kadar sohbete giremezsin.",
      SUPPORT_EMAIL &&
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
      PAYMENT_PROVIDER &&
        `Ödemeyi alan kuruluş üniversite e-posta adresini de görür: ${PAYMENT_PROVIDER}`,
      SUPPORT_EMAIL &&
        `Ödemeden bir saat sonra üyeliğin hâlâ açılmadıysa bize yaz: ${SUPPORT_EMAIL}`,
    ],
  },
  {
    title: "İletişim",
    items: [
      SUPPORT_EMAIL && `E-posta: ${SUPPORT_EMAIL}`,
      SOCIAL_MEDIA && `Sosyal medya: ${SOCIAL_MEDIA}`,
    ],
  },
];

// Leaves out the hidden rules, and a section when nothing is left in it.
export const allRules = sections
  .map(({ title, items }) => ({ title, items: items.filter(Boolean) }))
  .filter(({ items }) => items.length > 0);
