# Chatingle

Chatingle is a random chat app for university students in Türkiye. Students choose their university and chat with someone new.

**Live app:** https://www.fariszaidan.site/ (https://fariszaidannn.github.io/Chatingle/ leads to the same site)

**Promo video:** will be added here

This is the final project for the Web Tabanlı Programlama (BIL3103) course.

| Landing page | Universities | Chat | Reports, for the moderator |
|---|---|---|---|
| ![Landing page with rows of university logos](docs/landing.png) | ![University list filtered by "istanbul"](docs/universities.png) | ![A chat between two test students](docs/chat.png) | ![List of reports with filters](docs/reports.png) |

The students in the screenshots are invented.

## What it does

- Landing page where rows of university logos slide in opposite directions
- "Nasıl kullanılır?" help dialog
- University list with search by name or city. Turkish letters are optional, so "istanbul" also finds "İstanbul".
- Sign-in for all 205 universities: 64 of them offer Google and an email code, the other 141 an email code
- Matching with a student who is searching at the same time. For the first 15 seconds only students from other universities are matched, after that also from the same one.
- Messages, replies, "yazıyor…" and read ticks that reach the other student live. Reloading the page does not lose the chat.
- A chat ends for both students when one of them presses Skip or stays away for 2 minutes
- A practice chat with scripted answers, for when nobody else is online. Nothing in it is saved.
- Skip button that asks for a second press, with the Esc key as a shortcut on the web
- Reports with a reason and a note. The two students are never matched again.
- Pages for a moderator: a list of reports with filters, and a page for each report with a copy of the chat, where the moderator decides (no action, warning or ban), changes the decision or deletes the report
- A student who is reported by two people within 7 days is paused until a moderator decides
- Chats are deleted after 30 days, and students can delete their account

## Optional feature

**Supabase sign-in with protected screens.** `/rules`, `/chat` and `/reports` are shown only to a signed-in student (`src/components/student-only.tsx`), and `/reports` only to a moderator. The app only hides screens, so the database checks the same rules again with Row Level Security.

## Technologies

- React Native with Expo SDK 58
- Expo Router for the screens
- Reanimated for the moving logos
- Supabase for sign-in, the university list, the profiles, the chats and the reports. Realtime brings new messages.
- `pg_cron` in the database, for deleting old data every night
- TypeScript
- GitHub Pages for the web version

## Run it on your computer

```bash
npm install
npx expo start
```

The app needs a `.env` file first: copy `.env.example` and fill in the two values of your Supabase project.

Press `w` to open the app in a browser, or scan the QR code with Expo Go on a phone.

`npx tsc --noEmit` checks the types, and `npx expo lint` checks the code.

## Set up Supabase

1. Run the files in `supabase/migrations` in the SQL editor, in the order of their names.
2. **Authentication > URL Configuration**: set the Site URL to `https://www.fariszaidan.site/` and add these redirect URLs:
   - `https://www.fariszaidan.site/**`
   - `http://localhost:8081/**`
   - `chatingle://**` for an installed app, and `exp://**` while testing in Expo Go
3. **Google**: in Google Cloud, create an OAuth client of the type "Web application" with `https://<project>.supabase.co/auth/v1/callback` under **Authorized redirect URIs**, and publish its consent screen. When this address is missing or different, Google shows "Error 400: redirect_uri_mismatch". Then paste the client ID and the secret into **Authentication > Sign In / Providers > Google**.
4. **Email codes**: add an SMTP server in **Authentication > Emails**. Without one, Supabase writes only to the members of its own team. Then change the templates "Confirm sign up" and "Magic link or OTP" to `<p>Chatingle kodun: {{ .Token }}</p>`. Leave out the link, because the mail filters of some universities open it and use it up.
5. Keep **Confirm email** on. When it is off, anybody can claim an address that is not theirs.
6. **Moderator**: sign in once, then run `insert into private.moderators (student) select id from auth.users where email = '...';` in the SQL editor. "Şikâyetler" then appears on the landing page. Nobody can do this from the app.

The university of a student comes from the email address they have proved, not from the one they tapped. `private.university_of` in the profiles migration does this. The list was made from public DNS records, so an address ending can be wrong: correct it in the `universities` and `university_domains` tables, without a new version of the app.

## Publish the web version

```bash
npm run deploy
```

This builds the app and updates the `gh-pages` branch. The source code is on `main`. `public/CNAME` holds the domain, so `baseUrl` is not needed in `app.json`.

## License

[MIT](LICENSE)
