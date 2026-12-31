import { Stack, useRouter } from "expo-router";
import { ScreenMessage } from "@/components/screen-message";
import { StudentOnly } from "@/components/student-only";
import { ReportsProvider } from "@/hooks/use-reports";
import { colors } from "@/theme";

// Around the list and the page of one report. The database checks the moderator again for every
// question, so this one only decides what to show.
export default function ReportsLayout() {
  const router = useRouter();

  return (
    <StudentOnly>
      {(profile) =>
        profile.moderator ? (
          <ReportsProvider>
            <Stack
              screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page } }}
            />
          </ReportsProvider>
        ) : (
          <ScreenMessage
            text="Bu sayfayı yalnızca moderatörler açabilir."
            action="Ana sayfaya dön"
            onPress={() => router.replace("/")}
          />
        )
      }
    </StudentOnly>
  );
}
