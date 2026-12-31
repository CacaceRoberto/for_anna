// ✏️ Questo è l'unico file da toccare per cambiare i testi.
// Il testo va sempre fra i due accenti gravi `così`, e puoi andare a capo liberamente.

export default {

    // 🎅 LA LETTERA CHE BABBO NATALE LE CONSEGNA A MEZZANOTTE DEL 24.
    // Una riga bianca separa un paragrafo dall'altro.
    natale: `
Ciao mia lunetta 💫 💕,

stanotte siamo lontani, ma sopra di noi c'è la stessa luna, e a me basta guardarla per pensare a te.

Un giorno avrai le rose che nessuno ti ha mai dato. E la cosa più bella non saranno i fiori, ma il tuo sorriso quando li vedrai.

Per stasera ti mando solo queste parole. Le altre arrivano tra poco...

Buon Natale picci 💕🌹
`,

    // 💌 Le letterine nascoste sulla torre: una per riga, quante ne vuoi (fino a 14).
    letterine: [
        `Quando mi scrivi tu picci, sorrido prima ancora di leggere 💕`,
        `Hai il dono di rendere belle anche le giornate normali 💕`,
        `Non so come fai, ma dopo aver parlato con te sto sempre meglio 💕`,
        `Tra tutte le persone con cui potrei parlare, finisco sempre per cercare te 💕`,
        `Ti immagino a Montmartre al tramonto, con tutti che guardano il panorama e io che guardo te 💕`,
        `Leopardi parlava alla luna. Io, la sera, finisco sempre per pensare a te, mia lunetta 💕`,
        `Certi tramonti ti fanno restare in silenzio. Anche tu mi fai quell'effetto 💕`,
        `In un museo pieno di capolavori, mi distrarrei comunque a guardare te 💕`,
        `Monet ha passato anni a inseguire la luce. Gli sarebbe bastato incontrare te 💕`,
        `Mi fai sorridere senza motivo picci 💕`,
    ],

    // 🥂 LA LETTERINA CHE COMPARE DOPO I FUOCHI DEL 31.
    // Hai tempo fino alla sera del 31 per scriverla. Se resta vuota, lei legge solo «Buon anno, Anna 💕».
    capodanno: `
Ciao mia lunetta 💫💕,

te l'avevo detto che le altre parole sarebbero arrivate.

Leopardi parlava alla luna e le diceva «or volge l'anno». Stanotte l'anno gira davvero, e la lunetta a cui scrivo io sei tu.

I fuochi durano un minuto e poi si spengono. Il sorriso che mi fai venire tu dura molto di più.

Non so cosa porterà quest'anno, ma è lungo, e può succedere di tutto. Dante attraversa tutto l'inferno e alla fine esce «a riveder le stelle». Ecco, il tuo anno te lo auguro così.

Io intanto ti trovo indescrivibile. Hai un fascino tutto tuo, fuori e dentro. Beh, di carattere sei particolare... 😂 Scherzo dai, sei unica, e sei bella così come sei.

Si vede che ti fidi poco degli uomini, e ti capisco, finora hai conosciuto ragazzini immaturi. Ma non siamo tutti così.

Per me sei bella come Roma di notte, con tutte le luci accese. O come Napoli il 31 dicembre, quando i fuochi illuminano tutta la città. Di Giacomo, che Napoli la conosceva bene, scriveva «quanno sponta la luna a Marechiare». Secondo me aveva in mente una come te.

Buon anno picci 🙈💕
`,

    // ✍️ Il pulsante «Rispondi» sotto le lettere. Per accenderlo scrivi true, ma prima servono le regole nuove su Firebase.
    risposte: false,

    // 💗 I CUORI: l'indirizzo del tuo Realtime Database di Firebase, fra i due apici.
    // Esempio: 'https://nome-progetto-default-rtdb.europe-west1.firebasedatabase.app'
    // Finché resta vuoto, i cuori sulle letterine non si vedono.
    cuori: 'https://for-a-76789-default-rtdb.europe-west1.firebasedatabase.app',

    // 🎆 La scritta che compare alla fine dei fuochi.
    scritta: `Sei bella`,
};
