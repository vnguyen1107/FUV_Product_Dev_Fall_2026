# Prototype v1 (archived 02/12/2026)

The first prototype ("Quỹ Việc Sắp Tới"), built before we had screenshots of the real MoMo Quỹ app.
It is kept here because its logic is meant to come back as features on top of the MoMo-look shell in `/src`:

- `src/lib/kits.js`, `src/screens/StarterKit.jsx`: starter kits by situation
- `src/lib/money.js` (`perPaySuggestion`, `paydaysBetween`), `src/lib/cycle.js`: "góp X × N kỳ lương"
- `src/screens/PaydaySplit.jsx`: 1-tap payday split
- `src/screens/QuyDetail.jsx` (WithdrawSheet): soft-friction withdraw, lock until due date
- `src/screens/DuePay.jsx`: due-date payment, cover shortfall from the buffer, "Tạo lại cho năm sau"
- `src/lib/store.jsx`: A/B variants, tester ID, session, event log + CSV

To try it: open `prototype-v1.html` in a browser. This folder is not built by `npm run build`.
