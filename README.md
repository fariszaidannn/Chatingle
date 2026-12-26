# Chatingle

Chatingle is a random chat app for university students in Türkiye. Students choose their university and chat with someone new.

**Live app:** https://fariszaidannn.github.io/Chatingle/

This is the final project for the Web Tabanlı Programlama (BIL3103) course, and it is still in development.

## Working now

- University list with search by name or city. Turkish letters are optional, so "istanbul" also finds "İstanbul".
- Chat screen that shows the chosen university and the messages you type
- Skip button that asks for a second press, with the Esc key as a shortcut on the web

## Planned

- Sign-up with a university email address and a verification code
- Matching and messaging with another student
- Reporting a chat

## Technologies

- React Native with Expo SDK 58
- Expo Router for the screens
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
