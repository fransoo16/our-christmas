# ALINA — a Christmas journey

## Run it
Open the folder in VS Code, right-click `index.html` > **Open with Live Server**
(or run `python -m http.server` in this folder and open http://localhost:8000).
The password is the one you chose. It is checked in `js/entrance.js`.

## Edit
- **Four letters (still placeholders):** `js/letters-content.js`
- Door, ornament and globe messages: `js/messages.js`
- Final message: `js/final-message.js`
- Years Counter: `js/years-counter/` and `css/years-counter.css` (original code, leave as is)

## Calendar codes
Door number = alphabet position: 1=A ... 26=Z, 27=AA, 28=AB.
The 10 message doors open without a code.

## Start fresh before giving the gift
Progress is saved in the browser. To clear it, open the browser console and run `ALINA.reset()`.
Another device (her phone) starts fresh by itself.

## GitHub Pages + QR code
1. Delete the `original-reference` folder (the old site, kept only to check the counter).
2. Upload everything else to a repository, keeping the folders.
3. Settings > Pages > Deploy from a branch > `main` / root.
4. Make a QR code from the link GitHub gives you.

**Privacy:** the password only hides the screen. Anyone who finds a public repository or its files
can read the password and every message.
