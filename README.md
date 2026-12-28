# Chatingle

Chatingle is a random chat app for university students in Türkiye. Students choose their university and chat with someone new.

**Live app:** https://fariszaidannn.github.io/Chatingle/

This is the final project for the Web Tabanlı Programlama (BIL3103) course, and it is still in development.

## Working now

- Landing page where rows of university logos slide in opposite directions
- "Nasıl kullanılır?" help dialog
- University list with search by name or city. Turkish letters are optional, so "istanbul" also finds "İstanbul".
- Chat screen with search, typing, ended and reported states
- Skip button that asks for a second press, with the Esc key as a shortcut on the web

There is no server yet. The other student in the chat is played by `src/lib/demo-partner.ts`, and the chat screen says so.

## Planned

- Sign-up with a university email address and a verification code
- Matching and messaging with a real student
- Sending reports to an administrator

## Technologies

- React Native with Expo SDK 58
- Expo Router for the screens
- Reanimated for the moving logos
- TypeScript
- GitHub Pages for the web version

## Run it on your computer

```bash
npm install
npx expo start
```

Press `w` to open the app in a browser, or scan the QR code with Expo Go on a phone.

## Publish the web version

```bash
npm run deploy
```

This builds the app and updates the `gh-pages` branch. The source code is on `main`.

## License

[MIT](LICENSE)
