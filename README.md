# FATTY სამზარეულო

Kitchen app for FATTY Smash Burgers. Georgian only, made for the kitchen tablet and the cooks' iPhones.

- Daily checklists per cook (Luka, Nika, Lasha, everyone), many with photo proof
- Temperatures at opening and closing: prep fridge 0–2°C, storage fridge 0–4°C, freezer −18°C or colder, grill 230–270°C. Out of range turns red and asks what was done.
- Stock count (Monday and Thursday), waste log, meat/fat blend calculator, rota (view only)

## How it works

- The page is served by GitHub Pages (this repository).
- Every entry goes to a Google Apps Script web app (`apps-script/Code.gs`) that writes it to the **FATTY ჟურნალი** Google Sheet and saves photos to Drive. Cooks never open the sheet.
- A kitchen code, entered once per device, is checked on the Google side. The real code is only in the private Apps Script copy, never in this repository.
- Entries made without internet wait on the device and are sent later.
- On the 1st of each month a PDF of last month's temperatures and checklists is saved to the **არქივი** folder.

## What the owner can change without code

In the Google Sheet:

- **პროდუქტები**: stock items, units and minimums (rule `≤`, `<`, or `3` for the plenty/low/out buttons)
- **ლიმიტები**: temperature limits
- **გრაფიკი**: the rota, one row per day: date, who works, who is off, note

## Setup

1. In Google Drive (fattypattygeo), make a folder **FATTY HACCP** and in it a Google Sheet **FATTY ჟურნალი**.
2. In the sheet: Extensions → Apps Script. Paste `apps-script/Code.gs`. In Project Settings tick "Show appsscript.json" and paste `apps-script/appsscript.json`.
3. Change `KITCHEN_CODE` at the top of Code.gs. Run `setup` once and allow access.
4. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Copy the link ending in `/exec`.
5. Put that link in `config.js`.
