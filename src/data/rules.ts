// Not decided yet. A rule that needs one of these stays hidden until it is written here. The support
// address also belongs in public/gizlilik.html and public/kosullar.html.
const SUPPORT_EMAIL: string = "";
const SOCIAL_MEDIA: string = "";

// The three rules everybody has to accept before the first chat.
export const mainRules = [
  { rule: "Cinsel sohbet yasak", detail: "İkiniz de istiyor olsanız bile." },
  {
    rule: "Çıplak fotoğraf istemek ve cinsel teklif yasak",
    detail: "Bunun için başka bir uygulamaya çağırmak ya da para istemek de öyle.",
  },
  { rule: "Tehdit ve taciz yasak", detail: "Seni rahatsız eden olursa şikâyet et." },
];

// Every sentence here describes something the app or the database really does. The times are in
// supabase/migrations/20261231140000_privacy.sql.
const sections = [
  {
    title: "Sohbet kuralları",
    items: [...mainRules.map(({ rule, detail }) => `${rule}. ${detail}`), "Spam ve reklam yasak."],
  },
  {
    title: "Kuralı bozarsan",
    items: [
      "Moderatör şikâyet edilen sohbetin kopyasını inceler. Seni uyarabilir ya da en fazla 30 gün yasaklayabilir.",
      "Bir hafta içinde birden fazla kişi seni şikâyet ederse moderatör karar verene kadar yeni sohbete başlayamazsın.",
      SUPPORT_EMAIL &&
        `Yanlışlıkla yasaklandığını düşünüyorsan kanıtınla birlikte bize yaz: ${SUPPORT_EMAIL}`,
    ],
  },
  {
    title: "Kimler katılabilir",
    items: [
      "Listedeki bir üniversiteden e-posta adresi olan herkes.",
      "Hesabında yapılan her şeyden sen sorumlusun. Hesabını kimseyle paylaşma.",
    ],
  },
  {
    title: "Neleri saklıyoruz",
    items: [
      "Üniversite e-posta adresini ve üniversiteni, hesabını silene kadar.",
      "Google ile girersen Google’ın gönderdiği adını ve profil fotoğrafının adresini de. Bunları kimseye göstermeyiz.",
      "Sohbetleri en fazla 30 gün.",
      "Şikâyetleri ve şikâyet edilen sohbetlerin kopyasını, moderatörün kararından sonra bir yıl.",
    ],
  },
  {
    title: "Bilgilerini kim görebilir",
    items: [
      "Sohbet ettiğin kişi yalnızca üniversiteni ve şehrini görür.",
      "Moderatör yalnızca şikâyet edilen sohbetlerin kopyasını okur, e-posta adreslerini görmez. Açtığı her şikâyet kayda geçer.",
      "Projenin sahibi veritabanını yönettiği için teknik olarak bütün kayıtlara erişebilir.",
    ],
  },
  {
    title: "Ayrılmak istersen",
    items: [
      "Ana sayfadaki “Hesabımı sil” girişini, profilini ve sohbetlerini hemen siler.",
      "Şikâyet edilen sohbetlerin kopyası, süresi dolana kadar kalır.",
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
