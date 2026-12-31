// Why a chat can be reported. The keys are the ones the database accepts.
export const reportReasons = {
  harassment: "Taciz veya hakaret",
  sexual: "Cinsel içerik",
  threat: "Tehdit",
  spam: "Spam veya reklam",
  other: "Başka bir şey",
};

export type ReportReason = keyof typeof reportReasons;

// The same list as pairs, for drawing one button for each reason.
export const reasonList = Object.entries(reportReasons) as [ReportReason, string][];
