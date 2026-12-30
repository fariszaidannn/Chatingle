# Chatingle

Chatingle is a random chat app for university students in Türkiye. Students choose their university and chat with someone new.

**Live app:** https://fariszaidannn.github.io/Chatingle/

This is the final project for the Web Tabanlı Programlama (BIL3103) course, and it is still in development.

## Working now

- Landing page where rows of university logos slide in opposite directions
- "Nasıl kullanılır?" help dialog
- University list with search by name or city. Turkish letters are optional, so "istanbul" also finds "İstanbul".
- Sign-in for all 205 universities: 64 of them offer Google and an email code, the other 141 an email code
- A profile in Supabase with the student's university, city and whether they accepted the rules
- Matching with a student from another university who is searching at the same time
- Messages, replies, "yazıyor…" and read ticks that reach the other student live. Reloading the page does not lose the chat.
- Chats, messages and reports are saved in Supabase. In the app, only the two students can read their chat.
- A practice chat with scripted answers, for when nobody else is online. Nothing in it is saved.
- Skip button that asks for a second press, with the Esc key as a shortcut on the web

## Planned

- A screen where a moderator reads the reports. For now they are in the `reports` table in the Supabase dashboard.
- Deleting chats after 30 days, and pausing a student who is reported by several people, as the rules in the app say

## Technologies

- React Native with Expo SDK 58
- Expo Router for the screens
- Reanimated for the moving logos
- Supabase for sign-in, the university list, the profiles and the chats. Realtime brings new messages.
- TypeScript
- GitHub Pages for the web version

## Run it on your computer

```bash
npm install
npx expo start
```

The app needs a `.env` file first: copy `.env.example` and fill in the two values of your Supabase project.

Press `w` to open the app in a browser, or scan the QR code with Expo Go on a phone.

## Set up Supabase

1. Run the files in `supabase/migrations` in the SQL editor, in the order of their names.
2. **Authentication > URL Configuration**: set the Site URL to `https://fariszaidannn.github.io/Chatingle/` and add these redirect URLs:
   - `https://fariszaidannn.github.io/Chatingle/**`
   - `https://www.fariszaidan.site/**`, because GitHub Pages forwards the address above to this one
   - `http://localhost:8081/**`
   - `chatingle://**` for an installed app, and `exp://**` while testing in Expo Go
3. **Google**: in Google Cloud, create an OAuth client of the type "Web application" with `https://<project>.supabase.co/auth/v1/callback` under **Authorized redirect URIs**, and publish its consent screen. When this address is missing or different, Google shows "Error 400: redirect_uri_mismatch". Then paste the client ID and the secret into **Authentication > Sign In / Providers > Google**.
4. **Email codes**: add an SMTP server in **Authentication > Emails**. Without one, Supabase writes only to the members of its own team. Then change the templates "Confirm sign up" and "Magic link or OTP" to `<p>Chatingle kodun: {{ .Token }}</p>`. Leave out the link, because the mail filters of some universities open it and use it up.
5. Keep **Confirm email** on. When it is off, anybody can claim an address that is not theirs.

The university of a student comes from the email address they have proved, not from the one they tapped. `private.university_of` in the profiles migration does this. The list was made from public DNS records, so an address ending can be wrong: correct it in the `universities` and `university_domains` tables, without a new version of the app.

## Publish the web version

```bash
npm run deploy
```

This builds the app and updates the `gh-pages` branch. The source code is on `main`.

## License

[MIT](LICENSE)
