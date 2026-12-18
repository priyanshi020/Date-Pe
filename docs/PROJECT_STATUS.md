# DatePe Assignment - Project Status (saved 2026-12-17)

Read this first when you come back. It explains everything, even if the old chat is gone.

## The assignment

DatePe (Ruvox Technologies) Frontend Engineer task: build a **Profile Photo Analyzer**. User uploads one photo and gets:

1. Verdict (suitable or not), 2. Score out of 10, 3. Why that score, 4. How to improve it.
   Bonus: upload 3 photos, rate each, order by likeability, explain.
   Brief PDF: `C:\Users\krris\Downloads\datepe-engineer-assignment-question-paper.pdf`
   Deadline: 24 hours from 2026-12-17.

**Submit:** (1) demo video, (2) sample report, (3) write-up 1-2 pages in YOUR OWN WORDS, no AI allowed for the write-up.
**Then a 30-45 min call:** explain your logic, run the project, make one small code change live WITHOUT AI.
**Marks:** understanding 30, analysis quality 30, working solution 25, write-up 15.

## What is DONE (the project works)

Location: `C:\Users\krris\Desktop\datepe-photo-analyzer\datepe-photo-analyzer`

Restructured 2026-12-18 into a React (Vite) client + Express server with one file per scoring factor, tests, ESLint and Prettier. See `README.md` for the folder structure. Scoring output was checked identical to the first version on 20,000 random cases.

The key now lives in `server/.env` (never share or zip it). `demo/datepe-demo.mp4` is still only a placeholder.

**Run it:** `npm install`, then `npm run dev`, then open http://localhost:5173.

## What is LEFT (your to-do list)

- [ ] 1. Test with 3 of YOUR OWN real photos. If a result looks wrong, fix scoring (ask Claude with the file paths).
- [ ] 2. Record the real demo with Win+Alt+R (~2 min): upload one photo, show verdict, score, why, improve steps. Then the bonus: 3 photos ranked.
- [ ] 3. Click "Download report" in the app after analysing your photo = your sample report.
- [ ] 4. Do a short read-up on what makes dating photos work (10-15 min). Note 3-5 points and which scoring rule each led to.
- [ ] 5. Write the write-up YOURSELF (1-2 pages, simple English). Use `WRITEUP_NOTES.md` for facts only.
- [ ] 6. Practise the live changes in `WALKTHROUGH.md` without AI (change a weight, a cap, GAMMA).
- [ ] 7. Revoke the Gemini key at aistudio.google.com after you finish (it was pasted in a chat). Make a new one if needed and put it in `.env`.
- [ ] 8. Optional: the project is nested one folder too deep; flatten if you want.

## Rules to remember

- Write-up must be your own words. Claude can check it against the code for mistakes but should not write it.
- Use your own photos for the demo, no stock or AI faces.
- Free Gemini tier rate-limits parallel calls, so photos are analysed one by one (already handled).
- Do not zip or share `.env`.

## Honest weak points (say them on the call)

- Weights are my reasoned choices from common dating-photo advice, not fitted to real match data.
- Only tested on cartoon/sample images so far.
- AI can still be wrong in its observations; can't tell how recent a photo is.
- No automated tests.

## How to continue with Claude tomorrow

Open Claude Code in the folder above and say:
"Read PROJECT_STATUS.md and continue the DatePe assignment. Here are my photo paths: ..."
